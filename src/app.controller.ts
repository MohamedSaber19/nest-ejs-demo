import { Controller, Get, Query, Render } from '@nestjs/common';
import { ProductService } from './products/service/product/product.service';

@Controller('mystore')
export class AppController {
  constructor(private readonly productService: ProductService) {}

  @Get('home')
  @Render('home')
  async renderPage() {
    const products = await this.productService.getAllProducts();
    return { products };
  }

  @Get('add-product')
  @Render('add-product')
  renderAddProductPage() {
    return {};
  }

  @Get('login')
  @Render('login')
  renderLoginPage(
    @Query('message') message: string,
    @Query('username') username: string,
  ) {
    return { message, username };
  }

  @Get('sign-up')
  @Render('sign-up')
  renderSignupPage(
    @Query('message') message: string,
    @Query('username') username: string,
  ) {
    return { message, username };
  }
}
