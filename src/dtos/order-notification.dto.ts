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
import { ApiProperty } from '@nestjs/swagger';

export class OrderNotificationDto {
  @ApiProperty({ example: '5212291234567', description: 'Format Number 52 + 10 digits' })
  @Matches(/^521?\d{10}$/, {
    message: API_CONSTANTS.VALID_NUMBER,
  })
  toPhoneNumber: string;

  @ApiProperty({ example: '1001' })
  @IsString()
  @IsNotEmpty()
  orderId: string;

  @ApiProperty({ example: 'https://platform.com/orders/1001' })
  @IsUrl({ require_protocol: true })
  orderLink: string;

  @ApiProperty({ example: '2026-12-17T10:00:00Z' })
  @IsDateString()
  orderDate: string;

  @ApiProperty({ type: [OrderItemDto] })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => OrderItemDto)
  items: OrderItemDto[];

  @ApiProperty({ example: 150 })
  @IsNumber()
  @Min(0)
  subtotal: number;


  @ApiProperty({ example: 0 })
  @IsNumber()
  @Min(0)
  deliveryFee: number;

  @ApiProperty({ example: 150 })
  @IsNumber()
  @Min(0)
  total: number;
}
