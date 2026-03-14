import { Injectable } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { plainToInstance } from 'class-transformer';
import { prismaPaginate } from '../common/pagination.js';
import { PrismaService } from '../prisma.service.js';
import { UserRole } from '../generated/prisma/client.js';
import { CreateUserDto } from './dto/create-user.dto.js';
import { ResponseUserDto } from './dto/response-user.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async create(createUserDto: CreateUserDto) {
    const { password, ...rest } = createUserDto;
    const hashed = await bcrypt.hash(password, 10);
    const newUser = await this.prisma.user.create({
      data: { ...rest, password: hashed, role: (rest.role as UserRole) ?? UserRole.BUYER },
    });
    return plainToInstance(ResponseUserDto, newUser, { excludeExtraneousValues: true });
  }

  async findAll({ page = 1, limit = 20 }: { page?: number; limit?: number } = {}) {
    const { items, pagination } = await prismaPaginate<{ id: number } | any>({
      prismaClient: this.prisma,
      model: this.prisma.user,
      page,
      limit,
    });

    const users = plainToInstance(ResponseUserDto, items, { excludeExtraneousValues: true });
    return { users, pagination };
  }

  async findOne(id: number) {
    const row = await this.prisma.user.findUnique({ where: { id } });
    if (!row) return null;
    return plainToInstance(ResponseUserDto, row, { excludeExtraneousValues: true });
  }

  async update(id: number, updateUserDto: UpdateUserDto) {
    const data: Record<string, any> = { ...updateUserDto };
    if (data.password) {
      data.password = await bcrypt.hash(data.password, 10);
    }
    const row = await this.prisma.user.update({
      where: { id },
      data,
    });
    return plainToInstance(ResponseUserDto, row, { excludeExtraneousValues: true });
  }

  async remove(id: number) {
    const row = await this.prisma.user.delete({ where: { id } });
    return plainToInstance(ResponseUserDto, row, { excludeExtraneousValues: true });
  }
}
