import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { WhatsappApiError } from '../common/exceptions/whatsapp-api.error';
import {
  WHATSAPP_ERRORS,
  WHATSAPP_TIMEOUT_MS,
} from '../common/constants/error.constants';
import { OrderDetailData } from '../common/interfaces/order-detail.interface';
import { ORDER_MESSAGE_LABELS } from '../common/constants/order-message.constants';
import { STRING_HELPER } from '../common/constants/string-helper.constants';

@Injectable()
export class WhatsappService {
  private readonly logger = new Logger(WhatsappService.name);
  private readonly apiUrl: string;
  private readonly token: string;
  private readonly templateName: string;
  private readonly templateLang: string;

  constructor(private readonly config: ConfigService) {
    const { phoneNumberId, apiVersion, apiToken, templateName, templateLang } =
      this.config.getOrThrow('whatsapp');
    this.apiUrl = `https://graph.facebook.com/${apiVersion}/${phoneNumberId}/messages`;
    this.token = apiToken;
    this.templateName = templateName;
    this.templateLang = templateLang;
  }

  sendOrderTemplate(to: string, link: string) {
    return this.send({
      messaging_product: 'whatsapp',
      to,
      type: 'template',
      template: {
        name: this.templateName,
        language: { code: this.templateLang },
        components: [
          {
            type: 'body',
            parameters: [{ type: 'text', parameter_name: 'link', text: link }],
          },
        ],
      },
    });
  }

  sendOrderDetail(to: string, order: OrderDetailData) {
    const body = this.buildOrderDetail(order);

    return this.send({
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      to,
      type: 'text',
      text: { preview_url: false, body },
    });
  }

  private buildOrderDetail( order:OrderDetailData): string {
    const currencyFormat = (n: number) => `${STRING_HELPER.CURRENCY}${n} ${ORDER_MESSAGE_LABELS.CURRENCY}`;
    const orderDate = new Date(order.orderDate)
      .toLocaleString(ORDER_MESSAGE_LABELS.LOCALE, { timeZone: ORDER_MESSAGE_LABELS.TIME_ZONE },);

    return [
      `${ORDER_MESSAGE_LABELS.ORDER_GENERATED} ${STRING_HELPER.HASHTAG}${order.orderId}${STRING_HELPER.ASTERISK}`,
      `${ORDER_MESSAGE_LABELS.DATE} ${orderDate}`,
      STRING_HELPER.EMPTY,
      ORDER_MESSAGE_LABELS.PRODUCTS_HEADER,
      ...order.items.map((i) => `${STRING_HELPER.DASH} ${i.name} (x${i.amount})`),
      STRING_HELPER.EMPTY,
      `${ORDER_MESSAGE_LABELS.SUBTOTAL} ${currencyFormat(order.subtotal)}`,
      `${ORDER_MESSAGE_LABELS.DELIVERY} ${currencyFormat(order.deliveryFee)}`,
      `${ORDER_MESSAGE_LABELS.TOTAL} ${currencyFormat(order.total)}`,
    ].join('\n');
  }

  private async send(payload: object): Promise<{ messageId?: string }> {
    let response: Response;
    try {
      response = await fetch(this.apiUrl, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${this.token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(WHATSAPP_TIMEOUT_MS),
      });
    } catch (e) {
      this.logger.error(WHATSAPP_ERRORS.NETWORK_LOG, e);
      throw new WhatsappApiError(WHATSAPP_ERRORS.UNAVAILABLE);
    }

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const code: number | undefined = data?.error?.code;
      const message: string =
        data?.error?.message ?? WHATSAPP_ERRORS.UNKNOWN;
      this.logger.warn(`${WHATSAPP_ERRORS.REJECTED_LOG}: ${code} ${message}`);
      throw new WhatsappApiError(message, code, response.status);
    }

    return { messageId: data.messages?.[0]?.id };
  }

}
