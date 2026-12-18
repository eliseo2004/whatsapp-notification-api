import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { ApiKeyGuard } from '../common/guards/api-key.guard';
import { OrderNotificationDto } from '../dtos/order-notification.dto';
import { OrderNotificationService } from './order-notification.service';

@Controller('whatsapp')
export class WhatsappController {
  constructor(
    private readonly orderNotificationService: OrderNotificationService
  ) {}

  @UseGuards(ApiKeyGuard)
  @Post('orderNotification')
  sendOrderNotification(@Body() dto: OrderNotificationDto) {
    return this.orderNotificationService.sendOrderNotification(dto);
  }
}
