import { Body, Controller, Headers, Post, Req } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';
import { PaymentsService } from './payments.service';

@Controller('payments')
export class PaymentsController {
  constructor(
    private paymentsService: Pa../../../prisma/prisma.service
    private configService: ConfigService,
    private prisma: PrismaService,
  ) {}

  @Post('webhook')
  async webhook(@Req() req, @Headers('stripe-signature') signature: string) {
    const stripe = this.paymentsService.getStripe();

    const event = stripe.webhooks.constructEvent(
      req.rawBody,
      signature,
      this.configService.get<string>('STRIPE_WEBHOOK_SECRET')!,
    );

    if (event.type === 'checkout.session.completed') {
      const session = event.data.object as any;

      const orderId = session.metadata.orderId;

      await this.prisma.order.update({
        where: {
          id: orderId,
        },
        data: {
          status: 'PAID',
        },
      });
    }

    return {
      received: true,
    };
  }
}
