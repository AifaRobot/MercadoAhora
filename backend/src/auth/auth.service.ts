import { BadRequestException, ForbiddenException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { plainToInstance } from 'class-transformer';
import { UserRole } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma.service.js';
import { LoginAuthDto } from './dto/login-auth.dto.js';
import { RegisterAuthDto } from './dto/register-auth.dto.js';
import { ResponseAuthDto } from './dto/response-auth.dto.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  async register(registerAuthDto: RegisterAuthDto) {
    const { username, email, password, role = 'BUYER' } = registerAuthDto;

    const exists = await this.prisma.user.findFirst({
      where: { OR: [{ email }, { username }] },
    });
    if (exists) {
      throw new BadRequestException('User already exists');
    }

    const hashed = await bcrypt.hash(password, 10);
    const user = await this.prisma.user.create({
      data: { username, email, password: hashed, role: role as UserRole },
      select: { id: true, username: true, email: true, role: true },
    });

    const token = await this.signToken(user.id, user.username, user.email, user.role);
    return plainToInstance(ResponseAuthDto, { access_token: token, user }, { excludeExtraneousValues: true });
  }

  async login(loginAuthDto: LoginAuthDto) {
    const { username, password } = loginAuthDto;

    const user = await this.prisma.user.findUnique({
      where: { username },
      select: { id: true, username: true, email: true, role: true, isActive: true, password: true },
    });

    if (!user) throw new UnauthorizedException('Invalid credentials');

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) throw new UnauthorizedException('Invalid credentials');

    if (!user.isActive) throw new ForbiddenException('Account is disabled');

    const { password: _pwd, ...safeUser } = user;
    const token = await this.signToken(user.id, user.username, user.email, user.role);
    return plainToInstance(ResponseAuthDto, { access_token: token, user: safeUser }, { excludeExtraneousValues: true });
  }

  private async signToken(id: number, username: string, email: string, role: string) {
    const payload = { sub: id, username, email, role };
    return this.jwtService.signAsync(payload);
  }
}
