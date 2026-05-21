import { Injectable } from '@nestjs/common';
import axios from 'axios';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class ProductsService {
  constructor(private configService: ConfigService) {}

  async getProduct(productId: string, token: string) {
    const baseUrl = this.configService.get<string>('PRODUCT_SERVICE_URL');

    const response = await axios.get(`${baseUrl}/products/${productId}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    return response.data;
  }
}
