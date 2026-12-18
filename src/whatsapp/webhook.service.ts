import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, IsNull, Repository } from 'typeorm';
import { OrderNotification } from '../domain/order-notification.entity';
import { WhatsappService } from './whatsapp.service';
import { OrderNotificationStatusEnum } from '../common/enums/order-notification-status.enum';
import { WhatsappApiError } from '../common/exceptions/whatsapp-api.error';
import { ERROR } from '../common/constants/error.constants';

const STATUS_RULES: Record<string, { next: OrderNotificationStatusEnum; from: OrderNotificationStatusEnum[] }> = {
  delivered: {
    next: OrderNotificationStatusEnum.DELIVERED,
    from: [OrderNotificationStatusEnum.PENDING, OrderNotificationStatusEnum.SENT],
  },
  read: {
    next: OrderNotificationStatusEnum.READ,
    from: [OrderNotificationStatusEnum.PENDING, OrderNotificationStatusEnum.SENT, OrderNotificationStatusEnum.DELIVERED],
  },
  failed: {
    next: OrderNotificationStatusEnum.FAILED,
    from: [OrderNotificationStatusEnum.PENDING, OrderNotificationStatusEnum.SENT],
  },
};

@Injectable()
export class WebhookService {
  private readonly logger = new Logger(WebhookService.name);

  constructor(
    @InjectRepository(OrderNotification)
    private readonly orderNotificationRepository: Repository<OrderNotification>,
    private readonly whatsappService: WhatsappService,
  ) {}

  async handle(body: any): Promise<void> {
    for (const entry of body?.entry ?? []) {
      for (const change of entry.changes ?? []) {
        const value = change.value ?? {};
        for (const status of value.statuses ?? []) {
          await this.onStatus(status);
        }
        for (const message of value.messages ?? []) {
          await this.onMessage(message);
        }
      }
    }
  }
  private async onStatus(status: { id: string; status: string; errors?: { code?: number; title?: string }[] }) {
    const rule = STATUS_RULES[status.status];
    if (!rule) return;

    const failure = status.status === 'failed' ? status.errors?.[0] : undefined;

    await this.orderNotificationRepository.update(
      { waMessageId: status.id, status: In(rule.from) },
      {
        status: rule.next,
        ...(failure && { errorCode: failure.code ?? null, errorMessage: failure.title?.slice(0, 500) ?? null }),
      },
    );
  }

  private async onMessage(message: any) {
    const isButtonTap =
      message.type === 'button' ||
      (message.type === 'interactive' && message.interactive?.type === 'button_reply');

    const originalWamid: string | undefined = message.context?.id;
    if (!isButtonTap || !originalWamid) return;

    await this.confirmAndSendDetail(originalWamid);
  }

  private async confirmAndSendDetail(wamid: string) {
    const claim = await this.orderNotificationRepository.update(
      { waMessageId: wamid, detailSentAt: IsNull() },
      { status: OrderNotificationStatusEnum.CONFIRMED, confirmedAt: new Date(), detailSentAt: new Date() },
    );

    if (!claim.affected) return;

    const notification = await this.orderNotificationRepository.findOneByOrFail({ waMessageId: wamid });

    try {
      const { messageId } = await this.whatsappService.sendOrderDetail(notification.toPhone, {
        orderId: notification.orderId,
        orderDate: notification.orderDate,
        items: notification.items.map((i) => ({ name: i.name, amount: i.amount })),
        subtotal: notification.subtotal,
        deliveryFee: notification.deliveryFee,
        total: notification.total,
      });
      await this.orderNotificationRepository.update(notification.id, { detailWaMessageId: messageId ?? null });
    } catch (error) {
      await this.orderNotificationRepository.update(notification.id, {
        detailSentAt: null,
        errorCode: error instanceof WhatsappApiError ? (error.code ?? null) : null,
        errorMessage: (error instanceof Error ? error.message : ERROR.UNKNOW_ERROR).slice(0, 500),
      });
      this.logger.error(`${ERROR.ORDER_DETAILS_SEND_ERROR} ${notification.orderId}`, error);
    }
  }
}