import { Expose } from 'class-transformer';

export class ResponseCategoryDto {
  @Expose()
  id: number;

  @Expose()
  name: string;

  @Expose()
  slug: string;

  @Expose()
  description: string;

  @Expose()
  imageUrl: string;

  @Expose()
  parentId: number;

  @Expose()
  createdAt: Date;
}
