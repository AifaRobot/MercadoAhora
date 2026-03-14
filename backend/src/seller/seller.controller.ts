import { Body, Controller, Get, Param, ParseIntPipe, Patch, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { Roles } from '../auth/roles.decorator.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { UpsertSellerProfileDto } from './dto/upsert-seller-profile.dto.js';
import { SellerService } from './seller.service.js';

@Controller('seller')
@UseGuards(JwtAuthGuard)
export class SellerController {
  constructor(private readonly sellerService: SellerService) {}

  @Get('profile')
  @UseGuards(RolesGuard)
  @Roles('SELLER', 'ADMIN')
  getMyProfile() {
    return this.sellerService.getMyProfile();
  }

  @Post('profile')
  @UseGuards(RolesGuard)
  @Roles('SELLER', 'ADMIN')
  upsertProfile(@Body() dto: UpsertSellerProfileDto) {
    return this.sellerService.upsertProfile(dto);
  }

  @Get()
  @UseGuards(RolesGuard)
  @Roles('ADMIN')
  findAll() {
    return this.sellerService.findAll();
  }

  @Patch(':userId/verify')
  @UseGuards(RolesGuard)
  @Roles('ADMIN')
  verify(@Param('userId', ParseIntPipe) userId: number, @Body('isVerified') isVerified: boolean) {
    return this.sellerService.verify(userId, isVerified);
  }
}
