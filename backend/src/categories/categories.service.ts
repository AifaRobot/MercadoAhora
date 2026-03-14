import { Injectable, NotFoundException } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { PrismaService } from '../prisma.service.js';
import { CreateCategoryDto } from './dto/create-category.dto.js';
import { ResponseCategoryDto } from './dto/response-category.dto.js';

@Injectable()
export class CategoriesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateCategoryDto) {
    const row = await this.prisma.category.create({ data: dto });
    return plainToInstance(ResponseCategoryDto, row, { excludeExtraneousValues: true });
  }

  async findAll() {
    const rows = await this.prisma.category.findMany({
      include: { children: true },
      where: { parentId: null },
      orderBy: { name: 'asc' },
    });
    return plainToInstance(ResponseCategoryDto, rows, { excludeExtraneousValues: true });
  }

  async findOne(id: number) {
    const row = await this.prisma.category.findUnique({
      where: { id },
      include: {
        children: true,
        products: { where: { isDeleted: false, isActive: true }, take: 5 },
      },
    });
    if (!row) throw new NotFoundException('Category not found');
    return plainToInstance(ResponseCategoryDto, row, { excludeExtraneousValues: true });
  }

  async update(id: number, dto: Partial<CreateCategoryDto>) {
    const row = await this.prisma.category.update({ where: { id }, data: dto });
    return plainToInstance(ResponseCategoryDto, row, { excludeExtraneousValues: true });
  }

  async remove(id: number) {
    const row = await this.prisma.category.delete({ where: { id } });
    return plainToInstance(ResponseCategoryDto, row, { excludeExtraneousValues: true });
  }
}
