import { Expose, Type } from 'class-transformer';
import { IsInt, IsOptional, IsString, Max, Min } from 'class-validator';

export class PaginationQueryDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @IsOptional()
  page?: number = 1;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  @IsOptional()
  limit?: number = 20;

  @IsString()
  @IsOptional()
  sort?: string; // e.g. "createdAt"

  @IsString()
  @IsOptional()
  order?: 'asc' | 'desc';
}

export class PaginationMetaDto {
  @Expose()
  page!: number;

  @Expose()
  limit!: number;

  @Expose()
  total!: number;

  @Expose()
  pages!: number;
}

// Generic Prisma pagination helper for simple page/limit use-cases
export async function prismaPaginate<T>({
  prismaClient,
  model,
  where,
  select,
  include,
  page = 1,
  limit = 20,
  orderBy,
}: {
  prismaClient: any;
  model: any; // e.g. prismaClient.user
  where?: any;
  select?: any;
  include?: any;
  page?: number;
  limit?: number;
  orderBy?: any; // Prisma orderBy
}): Promise<{ items: T[]; pagination: PaginationMetaDto }> {
  const skip = (page - 1) * limit;
  const [rows, total] = await prismaClient.$transaction([
    model.findMany({ where, select, include, skip, take: limit, orderBy }),
    model.count({ where }),
  ]);

  const pages = Math.max(1, Math.ceil(total / limit));
  return {
    items: rows as T[],
    pagination: { page, limit, total, pages },
  };
}
