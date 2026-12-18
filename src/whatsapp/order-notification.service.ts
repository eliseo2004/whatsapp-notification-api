import { Injectable, BadGatewayException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { QueryFailedError, Repository } from 'typeorm';
import { OrderNotificationDto } from '../dtos/order-notification.dto';
import { WhatsappService } from './whatsapp.service';
import { OrderNotification } from '../domain/order-notification.entity';
import { OrderNotificationStatusEnum } from '../common/enums/order-notification-status.enum';
import { WhatsappApiError } from '../common/exceptions/whatsapp-api.error';
import { OrderItem } from '../domain/order-item.entity';
import { ERROR } from '../common/constants/error.constants';
import { API_CONSTANTS } from '../common/constants/api.constants';

@Injectable()
export class OrderNotificationService {
  constructor(
    @InjectRepository(OrderNotification)
    private readonly orderNotificationRepository: Repository<OrderNotification>,
    private readonly whatsappService: WhatsappService,
  ) {}

  async sendOrderNotification(dto: OrderNotificationDto) {
    const { orderNotification, created } = await this.findOrCreateOrderNotification(dto);

    if (!created && orderNotification.status !== OrderNotificationStatusEnum.FAILED) {
      return this.orderNotificationResponse(orderNotification, true);
    }

    orderNotification.attempts += 1;
    try {
      const { messageId } = await this.whatsappService.sendOrderTemplate(
        orderNotification.toPhone,
        orderNotification.orderLink,
      );
      orderNotification.status = OrderNotificationStatusEnum.SENT;
      orderNotification.waMessageId = messageId ?? null;
      orderNotification.errorCode = null;
      orderNotification.errorMessage = null;
    } catch (error) {
      orderNotification.status = OrderNotificationStatusEnum.FAILED;
      orderNotification.errorCode = error instanceof WhatsappApiError ? (error.code ?? null) : null;
      orderNotification.errorMessage = (error instanceof Error ? error.message : ERROR.UNKNOW_ERROR).slice(0, 500);
      await this.orderNotificationRepository.save(orderNotification);
      throw new BadGatewayException({
        message: ERROR.NOTIFICATION_SEND_FAILED,
        code: orderNotification.errorCode,
      });
    }

    await this.orderNotificationRepository.save(orderNotification);
    return this.orderNotificationResponse(orderNotification, false);
  }

  private async findOrCreateOrderNotification(dto: OrderNotificationDto) {
    const orderNotification = this.buildOrderNotification(dto);
    try {
      const savedOrderNotification = await this.orderNotificationRepository.save(orderNotification);
      return { orderNotification: savedOrderNotification, created: true };
    } catch (error) {
      if (error instanceof QueryFailedError && (error.driverError as { code?: string })?.code === API_CONSTANTS.UNIQUE_VIOLATION_CODE) {
        const existingOrderNotification = await this.orderNotificationRepository.findOneByOrFail({
          orderId: dto.orderId,
          toPhone: dto.toPhoneNumber,
        });
        return { orderNotification: existingOrderNotification, created: false };
      }
      throw error;
    }
  }

  private buildOrderNotification(dto: OrderNotificationDto): OrderNotification {
    const orderNotification = new OrderNotification();
    orderNotification.orderId = dto.orderId;
    orderNotification.toPhone = dto.toPhoneNumber;
    orderNotification.orderLink = dto.orderLink;
    orderNotification.orderDate = new Date(dto.orderDate);
    orderNotification.subtotal = dto.subtotal;
    orderNotification.deliveryFee = dto.deliveryFee;
    orderNotification.total = dto.total;
    orderNotification.items = dto.items.map((i) => {
      const item = new OrderItem();
      item.name = i.name;
      item.amount = i.amount;
      return item;
    });
    return orderNotification;
  }

  private orderNotificationResponse(orderNotification: OrderNotification, duplicated: boolean) {
    return {
      id: orderNotification.id,
      orderId: orderNotification.orderId,
      status: orderNotification.status,
      duplicated,
    };
  }
}