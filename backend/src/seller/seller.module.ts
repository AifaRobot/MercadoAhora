import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { PrismaService } from '../prisma.service.js';
import { SellerController } from './seller.controller.js';
import { SellerService } from './seller.service.js';

@Module({
  imports: [AuthModule],
  controllers: [SellerController],
  providers: [SellerService, PrismaService],
})
export class SellerModule {}
