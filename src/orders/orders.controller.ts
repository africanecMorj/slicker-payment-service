import {
  Body,
  Controller,
  Headers,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { OrdersService } from './orders.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CreateOrderDto } from './dto/create-order.dto';

@Controller('orders')
export class OrdersController {
  constructor(private ordersService: OrdersService) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  async createOrder(
    @Req() req,
    @Body() dto: CreateOrderDto,
    @Headers('authorization') authHeader: string,
  ) {
    return this.ordersService.createOrder(
      req.user.userId,
      dto,
      authHeader.replace('Bearer ', ''),
    );
  }
}
