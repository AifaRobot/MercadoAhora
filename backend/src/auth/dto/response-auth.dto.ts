import { Expose, Type } from 'class-transformer';

export class UserPayloadDto {
  @Expose()
  id: number;

  @Expose()
  username: string;

  @Expose()
  email: string;

  @Expose()
  role: string;
}

export class ResponseAuthDto {
  @Expose()
  access_token: string;

  @Expose()
  @Type(() => UserPayloadDto)
  user: UserPayloadDto;
}
