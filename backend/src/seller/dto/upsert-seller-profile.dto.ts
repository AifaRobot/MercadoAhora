import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class UpsertSellerProfileDto {
  @IsNotEmpty()
  @IsString()
  storeName: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  location?: string;
}
