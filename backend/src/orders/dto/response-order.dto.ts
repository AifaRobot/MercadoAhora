import { Expose, Transform, Type } from 'class-transformer';

const toNumber = ({ value }: { value: any }) =>
  value != null ? parseFloat(value.toString()) : value;

export class OrderItemDto {
  @Expose()
  id: number;

  @Expose()
  quantity: number;

  @Expose()
  @Transform(toNumber)
  unitPrice: number;

  @Expose()
  productId: number;
}

export class ResponseOrderDto {
  @Expose()
  id: number;

  @Expose()
  status: string;

  @Expose()
  @Transform(toNumber)
  totalAmount: number;

  @Expose()
  shippingAddress: string;

  @Expose()
  notes: string;

  @Expose()
  createdAt: Date;

  @Expose()
  @Type(() => OrderItemDto)
  items: OrderItemDto[];
}
