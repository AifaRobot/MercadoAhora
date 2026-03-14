import { Injectable, NotFoundException, Scope, Inject } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import type { FastifyRequest } from 'fastify';
import { plainToInstance } from 'class-transformer';
import { PrismaService } from '../prisma.service.js';
import { UpsertCartDto } from './dto/upsert-cart.dto.js';
import { ResponseCartItemDto } from './dto/response-cart.dto.js';
import { serialize } from '../common/serialize.js';

@Injectable({ scope: Scope.REQUEST })
export class CartService {
  constructor(
    private readonly prisma: PrismaService,
    @Inject(REQUEST) private readonly req: FastifyRequest,
  ) {}

  private get userId(): number {
    return (this.req as any).user?.sub;
  }

  async getCart() {
    const items = await this.prisma.cartItem.findMany({
      where: { userId: this.userId },
      include: {
        product: {
          select: {
            id: true,
            name: true,
            slug: true,
            price: true,
            ecoScore: true,
            stock: true,
            images: { where: { isPrimary: true }, take: 1 },
          },
        },
      },
    });
    return plainToInstance(ResponseCartItemDto, serialize(items), { excludeExtraneousValues: true });
  }

  async upsert(dto: UpsertCartDto) {
    const product = await this.prisma.product.findFirst({
      where: { id: dto.productId, isDeleted: false, isActive: true },
    });
    if (!product) throw new NotFoundException('Product not found');

    const item = await this.prisma.cartItem.upsert({
      where: { userId_productId: { userId: this.userId, productId: dto.productId } },
      create: { userId: this.userId, productId: dto.productId, quantity: dto.quantity },
      update: { quantity: dto.quantity },
      include: { product: { select: { id: true, name: true, slug: true, price: true, ecoScore: true } } },
    });
    return plainToInstance(ResponseCartItemDto, serialize(item), { excludeExtraneousValues: true });
  }

  async removeItem(productId: number) {
    await this.prisma.cartItem.delete({
      where: { userId_productId: { userId: this.userId, productId } },
    });
    return { message: 'Item removed from cart' };
  }

  async clearCart() {
    await this.prisma.cartItem.deleteMany({ where: { userId: this.userId } });
    return { message: 'Cart cleared' };
  }
}
