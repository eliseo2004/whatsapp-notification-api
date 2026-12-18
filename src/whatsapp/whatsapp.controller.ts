import { ApiKeyGuard } from '../common/guards/api-key.guard';
import { OrderNotificationDto } from '../dtos/order-notification.dto';
import { OrderNotificationService } from './order-notification.service';
import { ApiOperation, ApiSecurity, ApiTags } from '@nestjs/swagger';
import { Body, Controller, Post, UseGuards } from '@nestjs/common';

@ApiTags('whatsapp')
@ApiSecurity('api-key')
@UseGuards(ApiKeyGuard)
@Controller('whatsapp')
export class WhatsappController {
  constructor(
    private readonly orderNotificationService: OrderNotificationService
  ) {}

  @ApiOperation({ summary: 'Notify the seller of a new purchase by WhatsApp' })
  @Post('orderNotification')
  sendOrderNotification(@Body() dto: OrderNotificationDto) {
    return this.orderNotificationService.sendOrderNotification(dto);
  }
}
