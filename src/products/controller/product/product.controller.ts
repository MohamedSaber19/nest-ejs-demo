/* eslint-disable @typescript-eslint/no-unsafe-assignment */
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
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { ProductDto } from 'src/DTO/product.dto';
import { Product } from 'src/entities/product';
import { ProductService } from 'src/products/service/product/product.service';

@Controller('product')
export class ProductController {
  constructor(private readonly productService: ProductService) {}

  @Post('create')
  @Redirect('/mystore/home', 302)
  @UseInterceptors(
    FileInterceptor('image', {
      storage: diskStorage({
        destination: './public/uploads',
        filename: (req, file, cb) => {
          const uniqueSuffix =
            Date.now() + '-' + Math.round(Math.random() * 1e9);
          const originalName = file.originalname.replace(/\s+/g, '-');
          const filename = `${uniqueSuffix}-${originalName}`;
          cb(null, filename);
        },
      }),
    }),
  )
  async addProduct(
    @Body() productDto: ProductDto,
    @UploadedFile() file: Express.Multer.File,
  ): Promise<string> {
    console.log('Uploaded file:', file);
    if (file) {
      productDto.image = file.filename;
    }
    await this.productService.addProduct(productDto);
    return 'Product created successfully';
  }

  @Get('getById/:id')
  @UseInterceptors(
    FileInterceptor('image', {
      storage: diskStorage({
        destination: './public/uploads',
        filename: (req, file, cb) => {
          const uniqueSuffix =
            Date.now() + '-' + Math.round(Math.random() * 1e9);
          const originalName = file.originalname.replace(/\s+/g, '-');
          const filename = `${uniqueSuffix}-${originalName}`;
          cb(null, filename);
        },
      }),
    }),
  )
  @Render('edit-product')
  async getProductById(@Param('id', ParseIntPipe) id: number) {
    const product = await this.productService.getProductById(id);
    return { product };
  }

  @Put('update/:id')
  @Redirect('/mystore/home', 302)
  @UseInterceptors(
    FileInterceptor('image', {
      storage: diskStorage({
        destination: './public/uploads',
        filename: (req, file, cb) => {
          const uniqueSuffix =
            Date.now() + '-' + Math.round(Math.random() * 1e9);
          const originalName = file.originalname.replace(/\s+/g, '-');
          const filename = `${uniqueSuffix}-${originalName}`;
          cb(null, filename);
        },
      }),
    }),
  )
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
