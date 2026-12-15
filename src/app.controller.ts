import { Controller, Get, Query, Render } from '@nestjs/common';
import type { AuthUser } from './auth/auth-user.type';
import { CurrentUser } from './auth/decorators/current-user.decorator';
import { Public } from './auth/decorators/public.decorator';
import { ProductQueryDto } from './DTO/product-query.dto';
import type { Product } from './entities/product';
import { canEditProduct } from './products/policies/can-edit-product';
import { ProductService } from './products/service/product/product.service';

@Controller('mystore')
export class AppController {
  constructor(private readonly productService: ProductService) {}

  @Get('home')
  @Render('home')
  async renderPage(
    @Query() query: ProductQueryDto,
    @CurrentUser() user: AuthUser,
  ) {
    const result = await this.productService.getProducts(query);
    return {
      ...result,
      search: query.search,
      username: user.username,
      canEdit: (product: Product) => canEditProduct(user, product),
    };
  }

  @Get('add-product')
  @Render('add-product')
  renderAddProductPage() {
    return {};
  }

  @Public()
  @Get('login')
  @Render('login')
  renderLoginPage(
    @Query('message') message: string,
    @Query('username') username: string,
  ) {
    return { message, username };
  }

  @Public()
  @Get('sign-up')
  @Render('sign-up')
  renderSignupPage(
    @Query('message') message: string,
    @Query('username') username: string,
  ) {
    return { message, username };
  }
}
