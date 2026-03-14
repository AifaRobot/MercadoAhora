import { IsInt, IsPositive } from 'class-validator';

export class CreatePreferenceDto {
  @IsInt()
  @IsPositive()
  orderId!: number;
}
