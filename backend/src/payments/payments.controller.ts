import { Body, Controller, HttpCode, ParseIntPipe, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { CreatePreferenceDto } from './dto/create-preference.dto.js';
import { PaymentsService } from './payments.service.js';

@Controller('payments')
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  /** Crea una preferencia de MercadoPago y devuelve el init_point */
  @Post('preference')
  @UseGuards(JwtAuthGuard)
  createPreference(@Body() dto: CreatePreferenceDto) {
    return this.paymentsService.createPreference(dto.orderId);
  }

  /** Webhook de MercadoPago — sin autenticación JWT */
  @Post('webhook')
  @HttpCode(200)
  webhook(@Body() body: any) {
    return this.paymentsService.handleWebhook(body);
  }
}
