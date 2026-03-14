import { IsEnum, IsInt, IsNotEmpty, IsNumber, IsOptional, IsString, Min } from 'class-validator';
import { Transform } from 'class-transformer';

export class CreateProductDto {
  @IsNotEmpty()
  @IsString()
  name: string;

  @IsNotEmpty()
  @IsString()
  slug: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsNumber()
  @Min(0)
  @Transform(({ value }) => parseFloat(value))
  price: number;

  @IsInt()
  @Min(0)
  @Transform(({ value }) => parseInt(value))
  stock: number;

  @IsEnum(['AGROECOLOGICAL', 'ORGANIC', 'ARTISANAL', 'INDUSTRIAL_LOCAL', 'HIGH_IMPACT'])
  ecoScore: string;

  @IsInt()
  @Transform(({ value }) => parseInt(value))
  categoryId: number;
}
