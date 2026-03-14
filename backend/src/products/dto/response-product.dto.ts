import { Expose, Transform, Type } from 'class-transformer';

const toNumber = ({ value }: { value: any }) =>
  value != null ? parseFloat(value.toString()) : value;

export class ResponseImageDto {
  @Expose()
  id: number;

  @Expose()
  url: string;

  @Expose()
  isPrimary: boolean;
}

export class ResponseSellerDto {
  @Expose()
  id: number;

  @Expose()
  username: string;
}

export class ResponseProductDto {
  @Expose()
  id: number;

  @Expose()
  name: string;

  @Expose()
  slug: string;

  @Expose()
  description: string;

  @Expose()
  @Transform(toNumber)
  price: number;

  @Expose()
  stock: number;

  @Expose()
  ecoScore: string;

  @Expose()
  categoryId: number;

  @Expose()
  isActive: boolean;

  @Expose()
  createdAt: Date;

  @Expose()
  @Type(() => ResponseImageDto)
  images: ResponseImageDto[];

  @Expose()
  @Type(() => ResponseSellerDto)
  seller: ResponseSellerDto;
}
