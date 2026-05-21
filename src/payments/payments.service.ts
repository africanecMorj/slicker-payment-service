import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Stripe from 'stripe';

@Injectable()
export class PaymentsService {
  private stripe: Stripe;

  constructor(private configService: ConfigService) {
    this.stripe = new Stripe(configService.get<string>('STRIPE_SECRET_KEY')!, {
      apiVersion: '2025-04-30.basil',
    });
  }

  async createCheckoutSession(order: any) {
    const session = await this.stripe.checkout.sessions.create({
      mode: 'payment',
      line_items: order.items.map((item) => ({
        price_data: {
          currency: 'usd',
          product_data: {
            name: item.title,
          },
          unit_amount: Math.round(item.price * 100),
        },
        quantity: item.quantity,
      })),
      success_url: this.configService.get<string>('FRONTEND_SUCCESS_URL')!,
      cancel_url: this.configService.get<string>('FRONTEND_CANCEL_URL')!,
      metadata: {
        orderId: order.id,
      },
    });

    return session;
  }

  getStripe() {
    return this.stripe;
  }
}
