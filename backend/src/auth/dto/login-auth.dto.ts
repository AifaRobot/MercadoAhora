import { IsNotEmpty, MinLength } from 'class-validator';

export class LoginAuthDto {
  @IsNotEmpty()
  username: string;
  
  @IsNotEmpty()
  @MinLength(6)
  password: string;
}
