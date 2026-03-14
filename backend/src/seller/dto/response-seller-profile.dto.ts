import { Expose } from 'class-transformer';

export class ResponseSellerProfileDto {
  @Expose()
  id: number;

  @Expose()
  userId: number;

  @Expose()
  storeName: string;

  @Expose()
  description: string;

  @Expose()
  logoUrl: string;

  @Expose()
  location: string;

  @Expose()
  isVerified: boolean;

  @Expose()
  createdAt: Date;
}
