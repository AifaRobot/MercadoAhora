import { Expose, Transform, Type } from 'class-transformer';

const toNumber = ({ value }: { value: any }) =>
  value != null ? parseFloat(value.toString()) : value;

export class CartProductDto {
  @Expose()
  id: number;

  @Expose()
  name: string;

  @Expose()
  slug: string;

  @Expose()
  @Transform(toNumber)
  price: number;

  @Expose()
  ecoScore: string;
}

export class ResponseCartItemDto {
  @Expose()
  id: number;

  @Expose()
  quantity: number;

  @Expose()
  @Type(() => CartProductDto)
  product: CartProductDto;
}
