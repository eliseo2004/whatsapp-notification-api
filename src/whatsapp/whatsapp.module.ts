import { Module } from '@nestjs/common';
import { WhatsappController } from './whatsapp.controller';
import { WhatsappService } from './whatsapp.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OrderNotification } from '../domain/order-notification.entity';
import { OrderItem } from '../domain/order-item.entity';
import { OrderNotificationService } from './order-notification.service';
import { WebhookController } from './webhook.controller';
import { WebhookService } from './webhook.service';

@Module({
  imports: [TypeOrmModule.forFeature([OrderNotification, OrderItem])],
  controllers: [WhatsappController, WebhookController],
  providers: [WhatsappService, OrderNotificationService, WebhookService]
})
export class WhatsappModule {}
