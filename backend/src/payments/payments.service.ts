import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { MercadoPagoConfig, Preference, Payment } from 'mercadopago';
import { PrismaService } from '../prisma.service.js';
import { serialize } from '../common/serialize.js';

@Injectable()
export class PaymentsService {
  private readonly logger = new Logger(PaymentsService.name);
  private readonly mp: MercadoPagoConfig;

  constructor(private readonly prisma: PrismaService) {
    this.mp = new MercadoPagoConfig({
      accessToken: process.env.MERCADOPAGO_ACCESS_TOKEN || '',
    });
  }

  async createPreference(orderId: number) {
    if (!process.env.MERCADOPAGO_ACCESS_TOKEN) {
      throw new BadRequestException('MercadoPago no está configurado');
    }

    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      include: { items: { include: { product: true } } },
    });

    if (!order) throw new NotFoundException('Order not found');

    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
    const webhookUrl = process.env.MP_WEBHOOK_URL;

    const serialized = serialize(order);

    const preferenceClient = new Preference(this.mp);
    const result = await preferenceClient.create({
      body: {
        external_reference: String(orderId),
        items: serialized.items.map((item: any) => ({
          id: String(item.productId),
          title: item.product?.name || `Producto #${item.productId}`,
          quantity: item.quantity,
          unit_price: parseFloat(String(item.unitPrice)),
          currency_id: 'ARS',
        })),
        back_urls: {
          success: `${frontendUrl}/orders/${orderId}?mp_status=approved`,
          failure: `${frontendUrl}/orders/${orderId}?mp_status=failure`,
          pending: `${frontendUrl}/orders/${orderId}?mp_status=pending`,
        },
        ...(frontendUrl.startsWith('https') ? { auto_return: 'approved' } : {}),
        ...(webhookUrl ? { notification_url: webhookUrl } : {}),
      },
    });

    return {
      initPoint: result.init_point,
      sandboxInitPoint: result.sandbox_init_point,
    };
  }

  async handleWebhook(body: any) {
    if (body?.type !== 'payment' || !body?.data?.id) return;

    try {
      const paymentClient = new Payment(this.mp);
      const payment = await paymentClient.get({ id: String(body.data.id) });

      const orderId = parseInt(String(payment.external_reference || '0'));
      if (!orderId) return;

      const mpStatus = payment.status || 'pending';

      const orderStatusMap: Record<string, string> = {
        approved: 'CONFIRMED',
        rejected: 'CANCELLED',
        cancelled: 'CANCELLED',
        refunded: 'REFUNDED',
        charged_back: 'REFUNDED',
        pending: 'PENDING',
        in_process: 'PENDING',
        authorized: 'PENDING',
      };

      const paymentStatusMap: Record<string, string> = {
        approved: 'APPROVED',
        rejected: 'REJECTED',
        cancelled: 'REJECTED',
        refunded: 'REFUNDED',
        charged_back: 'REFUNDED',
        pending: 'PENDING',
        in_process: 'PENDING',
        authorized: 'PENDING',
      };

      await this.prisma.order.update({
        where: { id: orderId },
        data: { status: (orderStatusMap[mpStatus] || 'PENDING') as any },
      });

      await this.prisma.payment.upsert({
        where: { orderId },
        create: {
          orderId,
          status: (paymentStatusMap[mpStatus] || 'PENDING') as any,
          provider: 'mercadopago',
          externalId: String(body.data.id),
          amount: payment.transaction_amount || 0,
          currency: 'ARS',
          metadata: payment as any,
        },
        update: {
          status: (paymentStatusMap[mpStatus] || 'PENDING') as any,
          externalId: String(body.data.id),
          metadata: payment as any,
        },
      });

      this.logger.log(`Webhook processed: order=${orderId} mp_status=${mpStatus}`);
    } catch (err) {
      this.logger.error('Webhook error', err);
    }
  }
}
