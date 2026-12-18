import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { OrderNotification } from './order-notification.entity';

@Entity('order_item')
export class OrderItem {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column({ type: 'int' })
  amount: number;

  @ManyToOne(()=> OrderNotification, (n) => n.items, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'notification' })
  notification: OrderNotification;
}