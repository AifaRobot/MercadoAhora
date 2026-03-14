import { Body, Controller, Delete, Get, Param, ParseIntPipe, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { CartService } from './cart.service.js';
import { UpsertCartDto } from './dto/upsert-cart.dto.js';

@Controller('cart')
@UseGuards(JwtAuthGuard)
export class CartController {
  constructor(private readonly cartService: CartService) {}

  @Get()
  getCart() {
    return this.cartService.getCart();
  }

  @Post()
  upsert(@Body() dto: UpsertCartDto) {
    return this.cartService.upsert(dto);
  }

  @Delete(':productId')
  removeItem(@Param('productId', ParseIntPipe) productId: number) {
    return this.cartService.removeItem(productId);
  }

  @Delete()
  clearCart() {
    return this.cartService.clearCart();
  }
}
