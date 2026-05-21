import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ProductsService } from '../products/products.service';
import { PaymentsService } from '../payments/payments.service';
import { CreateOrderDto } from './dto/create-order.dto';

@Injectable()
export class OrdersService {
  constructor(
    private prisma: PrismaService,
    private productsService: ProductsService,
    private paymentsService: PaymentsService,
  ) {}

  async createOrder(userId: string, dto: CreateOrderDto, token: string) {
    let total = 0;

    const items = [];

    for (const item of dto.items) {
      const product = await this.productsService.getProduct(
        item.productId,
        token,
      );

      total += product.price * item.quantity;

      items.push({
        productId: product.id,
        title: product.title,
        quantity: item.quantity,
        price: product.price,
      });
    }

    const order = await this.prisma.order.create({
      data: {
        userId,
        total,
        items: {
          create: items,
        },
      },
      include: {
        items: true,
      },
    });

    const session = await this.paymentsService.createCheckoutSession(order);

    await this.prisma.order.update({
      where: {
        id: order.id,
      },
      data: {
        paymentId: session.id,
      },
    });

    return {
      orderId: order.id,
      checkoutUrl: session.url,
    };
  }
}
