/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { Controller, Get, Query, Render, Req } from '@nestjs/common';
import type { Request } from 'express';
import 'express-session';
import { ProductService } from './products/service/product/product.service';

@Controller('mystore')
export class AppController {
  constructor(private readonly productService: ProductService) {}

  @Get('home')
  @Render('home')
  async renderPage() {
    const products = await this.productService.getAllProducts();
    return { products, isLoggedIn: global.isLoggedIn === 'true' };
  }

  @Get('add-product')
  @Render('add-product')
  renderAddProductPage() {
    return { isLoggedIn: global.isLoggedIn === 'true' };
  }

  @Get('login')
  @Render('login')
  renderLoginPage(
    @Req() req: Request,
    @Query('message') message: string,
    @Query('username') username: string,
  ) {
    const isLoggedIn = global.isLoggedIn === 'true';
    return { isLoggedIn: isLoggedIn, message, username };
  }

  @Get('sign-up')
  @Render('sign-up')
  renderSignupPage(
    @Req() req: Request,
    @Query('message') message: string,
    @Query('username') username: string,
  ) {
    const isLoggedIn = global.isLoggedIn === 'true';
    return { isLoggedIn: isLoggedIn, message, username };
  }
}
