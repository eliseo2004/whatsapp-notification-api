import {
  Column,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import { OrderNotificationStatusEnum } from '../common/enums/order-notification-status.enum';
import { OrderItem } from './order-item.entity';

@Entity('order_notification')
@Unique(['orderId', 'toPhone'])
@Index(['status'])
export class OrderNotification {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  orderId: string;

  @Column()
  toPhone: string;

  @Column()
  orderLink: string;

  @Column({ type: 'enum', enum: OrderNotificationStatusEnum, default: OrderNotificationStatusEnum.PENDING })
  status: OrderNotificationStatusEnum;

  @Column({ type: 'timestamptz' })
  orderDate: Date;

  @OneToMany(() => OrderItem, (item) => item.notification, {cascade: ['insert'], eager: true})
  items: OrderItem[];

  @Column('decimal')
  subtotal: number;

  // @Column('decimal')
  // discount: number

  @Column("decimal")
  deliveryFee: number;

  @Column('decimal')
  total: number;

  @Column({ type: 'varchar', nullable: true, unique: true})
  waMessageId: string | null;

  @Column({ type: 'int', nullable: true })
  errorCode: number | null;

  @Column({ type: 'text', nullable: true })
  errorMessage: string | null;

  @Column({ type: 'int', default: 0 })
  attempts: number;

  @Column({ type: 'timestamptz', nullable: true })
  confirmedAt: Date | null;

  @Column({ type: 'timestamptz', nullable: true })
  detailSentAt: Date | null;

  @Column({ type: 'varchar', nullable: true, unique: true })
  detailWaMessageId: string | null;


}