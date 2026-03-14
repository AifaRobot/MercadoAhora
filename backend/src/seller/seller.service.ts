import { Injectable, NotFoundException, Scope, Inject } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import type { FastifyRequest } from 'fastify';
import { plainToInstance } from 'class-transformer';
import { PrismaService } from '../prisma.service.js';
import { UpsertSellerProfileDto } from './dto/upsert-seller-profile.dto.js';
import { ResponseSellerProfileDto } from './dto/response-seller-profile.dto.js';

@Injectable({ scope: Scope.REQUEST })
export class SellerService {
  constructor(
    private readonly prisma: PrismaService,
    @Inject(REQUEST) private readonly req: FastifyRequest,
  ) {}

  private get userId(): number {
    return (this.req as any).user?.sub;
  }

  async getMyProfile() {
    const profile = await this.prisma.sellerProfile.findUnique({ where: { userId: this.userId } });
    if (!profile) throw new NotFoundException('Seller profile not found');
    return plainToInstance(ResponseSellerProfileDto, profile, { excludeExtraneousValues: true });
  }

  async upsertProfile(dto: UpsertSellerProfileDto) {
    const profile = await this.prisma.sellerProfile.upsert({
      where: { userId: this.userId },
      create: { userId: this.userId, ...dto },
      update: { ...dto },
    });
    return plainToInstance(ResponseSellerProfileDto, profile, { excludeExtraneousValues: true });
  }

  async findAll() {
    const profiles = await this.prisma.sellerProfile.findMany({
      include: { user: { select: { id: true, username: true, email: true } } },
    });
    return plainToInstance(ResponseSellerProfileDto, profiles, { excludeExtraneousValues: true });
  }

  async verify(userId: number, isVerified: boolean) {
    const profile = await this.prisma.sellerProfile.update({
      where: { userId },
      data: { isVerified },
    });
    return plainToInstance(ResponseSellerProfileDto, profile, { excludeExtraneousValues: true });
  }
}
