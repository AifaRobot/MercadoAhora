import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from './generated/prisma/client.js';

const TABLES = [
  'users', 'seller_profiles', 'categories', 'products',
  'product_images', 'cart_items', 'orders', 'order_items', 'payments',
];

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit {
  private readonly logger = new Logger(PrismaService.name);

  constructor() {
    const connectionString = process.env["DATABASE_URL"] ||
      'postgresql://admin:admin123@127.0.0.1:5432/mercadoahora';
    const adapter = new PrismaPg({ connectionString });
    super({ adapter });
  }

  async onModuleInit() {
    for (const table of TABLES) {
      try {
        await this.$executeRawUnsafe(
          `SELECT setval(pg_get_serial_sequence('${table}', 'id'), COALESCE(MAX(id), 0) + 1, false) FROM "${table}"`
        );
      } catch {
        // tabla no existe aún o no tiene secuencia — ignorar
      }
    }
    this.logger.log('Sequences synced');
  }
}
