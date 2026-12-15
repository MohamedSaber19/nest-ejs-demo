import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Put,
  Redirect,
  Render,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import type { AuthUser } from 'src/auth/auth-user.type';
import { CurrentUser } from 'src/auth/decorators/current-user.decorator';
import { ProductDto } from 'src/DTO/product.dto';
import { Product } from 'src/entities/product';
import { imageUploadOptions } from 'src/products/config/image-upload.options';
import { ProductOwnerGuard } from 'src/products/guards/product-owner.guard';
import { ProductService } from 'src/products/service/product/product.service';

@Controller('product')
export class ProductController {
  constructor(private readonly productService: ProductService) {}

  @Post('create')
  @Redirect('/mystore/home', 302)
  @UseInterceptors(FileInterceptor('image', imageUploadOptions))
  async addProduct(
    @Body() productDto: ProductDto,
    @UploadedFile() file: Express.Multer.File,
    @CurrentUser() user: AuthUser,
  ): Promise<string> {
    if (file) {
      productDto.image = file.filename;
    }
    await this.productService.addProduct(productDto, user);
    return 'Product created successfully';
  }

  @UseGuards(ProductOwnerGuard)
  @Get('getById/:id')
  @Render('edit-product')
  async getProductById(@Param('id', ParseIntPipe) id: number) {
    const product = await this.productService.getProductById(id);
    return { product };
  }

  @UseGuards(ProductOwnerGuard)
  @Put('update/:id')
  @Redirect('/mystore/home', 302)
  @UseInterceptors(FileInterceptor('image', imageUploadOptions))
  async updateProduct(
    @Param('id', ParseIntPipe) id: number,
    @Body() productDto: ProductDto,
    @UploadedFile() file: Express.Multer.File,
  ): Promise<Product | null> {
    if (file) {
      productDto.image = file.filename;
    }
    const updatedProduct = await this.productService.updateProduct(
      id,
      productDto,
    );
    return updatedProduct;
  }

  @UseGuards(ProductOwnerGuard)
  @Delete('delete/:id')
  @Redirect('/mystore/home', 302)
  async deleteProduct(@Param('id', ParseIntPipe) id: number): Promise<string> {
    const isDeleted = await this.productService.deleteProduct(id);
    if (isDeleted) {
      return `Product with ID ${id} deleted successfully`;
    } else {
      return `Product with ID ${id} not found`;
    }
  }
}
