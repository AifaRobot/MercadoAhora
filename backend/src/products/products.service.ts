import { BadRequestException, ForbiddenException, Injectable, NotFoundException, Scope, Inject } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import type { FastifyRequest } from 'fastify';
import { plainToInstance } from 'class-transformer';
import { PrismaService } from '../prisma.service.js';
import { CreateProductDto } from './dto/create-product.dto.js';
import { QueryProductDto } from './dto/query-product.dto.js';
import { ResponseProductDto } from './dto/response-product.dto.js';
import { uploadImageBuffer } from '../common/cloudinary.js';
import { serialize } from '../common/serialize.js';

@Injectable({ scope: Scope.REQUEST })
export class ProductsService {
  constructor(
    private readonly prisma: PrismaService,
    @Inject(REQUEST) private readonly req: FastifyRequest,
  ) {}

  private get userId(): number {
    return (this.req as any).user?.sub;
  }

  private get isAdmin(): boolean {
    return (this.req as any).user?.role === 'ADMIN';
  }

  async create(dto: CreateProductDto) {
    const product = await this.prisma.product.create({
      data: {
        name: dto.name,
        slug: dto.slug,
        description: dto.description,
        price: dto.price,
        stock: dto.stock,
        ecoScore: dto.ecoScore as any,
        categoryId: dto.categoryId,
        sellerId: this.userId,
      },
      include: { images: true, seller: { select: { id: true, username: true } } },
    });

    return plainToInstance(ResponseProductDto, serialize(product), { excludeExtraneousValues: true });
  }

  async findAll(query: QueryProductDto) {
    const { search, categoryId, ecoScore, page = 1, limit = 20 } = query;
    const skip = (page - 1) * limit;

    const where: any = { isDeleted: false, isActive: true };
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }
    if (categoryId) where.categoryId = categoryId;
    if (ecoScore) where.ecoScore = ecoScore;

    const [total, items] = await Promise.all([
      this.prisma.product.count({ where }),
      this.prisma.product.findMany({
        where,
        include: {
          images: { where: { isPrimary: true }, take: 1 },
          seller: { select: { id: true, username: true } },
          category: { select: { id: true, name: true, slug: true } },
        },
        skip,
        take: limit,
        orderBy: [{ createdAt: 'desc' }],
      }),
    ]);

    const products = plainToInstance(ResponseProductDto, serialize(items), { excludeExtraneousValues: true });
    return {
      products,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }

  async findMySeller() {
    const items = await this.prisma.product.findMany({
      where: { sellerId: this.userId, isDeleted: false },
      include: {
        images: { where: { isPrimary: true }, take: 1 },
        category: { select: { id: true, name: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
    return plainToInstance(ResponseProductDto, serialize(items), { excludeExtraneousValues: true });
  }

  async findOne(slug: string) {
    const row = await this.prisma.product.findFirst({
      where: { slug, isDeleted: false },
      include: {
        images: true,
        seller: { select: { id: true, username: true } },
        category: { select: { id: true, name: true, slug: true } },
      },
    });
    if (!row) throw new NotFoundException('Product not found');
    return plainToInstance(ResponseProductDto, serialize(row), { excludeExtraneousValues: true });
  }

  async findById(id: number) {
    const row = await this.prisma.product.findFirst({
      where: { id, isDeleted: false },
      include: {
        images: true,
        seller: { select: { id: true, username: true } },
        category: { select: { id: true, name: true, slug: true } },
      },
    });
    if (!row) throw new NotFoundException('Product not found');
    return plainToInstance(ResponseProductDto, serialize(row), { excludeExtraneousValues: true });
  }

  async update(id: number, dto: Partial<CreateProductDto>) {
    const product = await this.prisma.product.findUnique({ where: { id } });
    if (!product) throw new NotFoundException('Product not found');

    if (!this.isAdmin && product.sellerId !== this.userId) {
      throw new ForbiddenException('You can only edit your own products');
    }

    const row = await this.prisma.product.update({
      where: { id },
      data: dto as any,
      include: { images: true, seller: { select: { id: true, username: true } } },
    });
    return plainToInstance(ResponseProductDto, serialize(row), { excludeExtraneousValues: true });
  }

  async remove(id: number) {
    const product = await this.prisma.product.findUnique({ where: { id } });
    if (!product) throw new NotFoundException('Product not found');

    if (!this.isAdmin && product.sellerId !== this.userId) {
      throw new ForbiddenException('You can only delete your own products');
    }

    const row = await this.prisma.product.update({
      where: { id },
      data: { isDeleted: true },
    });
    return plainToInstance(ResponseProductDto, serialize(row), { excludeExtraneousValues: true });
  }

  async addImage(id: number, buffer: Buffer, mimetype: string) {
    const product = await this.prisma.product.findFirst({
      where: { id, isDeleted: false },
      include: { images: true },
    });
    if (!product) throw new NotFoundException('Product not found');

    if (!this.isAdmin && product.sellerId !== this.userId) {
      throw new ForbiddenException('Access denied');
    }

    if (!mimetype.startsWith('image/')) {
      throw new BadRequestException('Only image files are allowed');
    }

    const isPrimary = product.images.length === 0;
    const { url } = await uploadImageBuffer(
      buffer,
      `${id}-${Date.now()}`,
      'mercadoahora/products',
    );

    const image = await this.prisma.productImage.create({
      data: { productId: id, url, isPrimary },
    });

    return image;
  }

  async deleteImage(productId: number, imageId: number) {
    const product = await this.prisma.product.findUnique({ where: { id: productId } });
    if (!product) throw new NotFoundException('Product not found');

    if (!this.isAdmin && product.sellerId !== this.userId) {
      throw new ForbiddenException('Access denied');
    }

    await this.prisma.productImage.delete({ where: { id: imageId, productId } });

    const next = await this.prisma.productImage.findFirst({
      where: { productId },
      orderBy: { id: 'asc' },
    });
    if (next) {
      await this.prisma.productImage.update({ where: { id: next.id }, data: { isPrimary: true } });
    }

    return { message: 'Image deleted' };
  }
}
