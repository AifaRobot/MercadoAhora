import { BadRequestException, Injectable, NotFoundException, Scope, Inject } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import type { FastifyRequest } from 'fastify';
import { plainToInstance } from 'class-transformer';
import { PrismaService } from '../prisma.service.js';
import { CreateOrderDto } from './dto/create-order.dto.js';
import { ResponseOrderDto } from './dto/response-order.dto.js';
import { serialize } from '../common/serialize.js';

@Injectable({ scope: Scope.REQUEST })
export class OrdersService {
  constructor(
    private readonly prisma: PrismaService,
    @Inject(REQUEST) private readonly req: FastifyRequest,
  ) {}

  private get userId(): number {
    return (this.req as any).user?.sub;
  }

  async createFromCart(dto: CreateOrderDto) {
    const cartItems = await this.prisma.cartItem.findMany({
      where: { userId: this.userId },
      include: { product: true },
    });

    if (cartItems.length === 0) throw new BadRequestException('Cart is empty');

    const total = cartItems.reduce((sum, item) => sum + Number(item.product.price) * item.quantity, 0);

    const order = await this.prisma.order.create({
      data: {
        buyerId: this.userId,
        totalAmount: total,
        shippingAddress: dto.shippingAddress,
        notes: dto.notes,
        items: {
          create: cartItems.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
            unitPrice: item.product.price,
          })),
        },
      },
      include: { items: true },
    });

    // Clear the cart after order creation
    await this.prisma.cartItem.deleteMany({ where: { userId: this.userId } });

    return plainToInstance(ResponseOrderDto, serialize(order), { excludeExtraneousValues: true });
  }

  async findMyOrders() {
    const orders = await this.prisma.order.findMany({
      where: { buyerId: this.userId },
      include: { items: { include: { product: { select: { id: true, name: true, slug: true } } } } },
      orderBy: { createdAt: 'desc' },
    });
    return plainToInstance(ResponseOrderDto, serialize(orders), { excludeExtraneousValues: true });
  }

  async findOne(id: number) {
    const order = await this.prisma.order.findFirst({
      where: { id, buyerId: this.userId },
      include: {
        items: { include: { product: { select: { id: true, name: true, slug: true } } } },
        payment: true,
      },
    });
    if (!order) throw new NotFoundException('Order not found');
    return plainToInstance(ResponseOrderDto, serialize(order), { excludeExtraneousValues: true });
  }

  async findAll() {
    const orders = await this.prisma.order.findMany({
      include: {
        buyer: { select: { id: true, username: true, email: true } },
        items: true,
        payment: true,
      },
      orderBy: { createdAt: 'desc' },
    });
    return plainToInstance(ResponseOrderDto, serialize(orders), { excludeExtraneousValues: true });
  }

  async updateStatus(id: number, status: string) {
    const order = await this.prisma.order.update({
      where: { id },
      data: { status: status as any },
      include: { items: true },
    });
    return plainToInstance(ResponseOrderDto, serialize(order), { excludeExtraneousValues: true });
  }
}
