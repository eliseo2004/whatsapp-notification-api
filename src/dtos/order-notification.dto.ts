import {
  ArrayMinSize,
  IsArray,
  IsDateString,
  IsNotEmpty,
  IsNumber,
  IsString,
  IsUrl,
  Matches,
  Min,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { OrderItemDto } from './order-item.dto';
import { API_CONSTANTS } from '../common/constants/api.constants';

export class OrderNotificationDto {
  @Matches(/^521?\d{10}$/, {
    message: API_CONSTANTS.VALID_NUMBER,
  })
  toPhoneNumber: string;

  @IsString()
  @IsNotEmpty()
  orderId: string;

  @IsUrl({ require_protocol: true })
  orderLink: string;

  @IsDateString()
  orderDate: string;

  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => OrderItemDto)
  items: OrderItemDto[];

  @IsNumber() @Min(0) subtotal: number;
  @IsNumber() @Min(0) deliveryFee: number;
  @IsNumber() @Min(0) total: number;
}
