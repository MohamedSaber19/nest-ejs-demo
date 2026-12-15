import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { rm } from 'fs/promises';
import { basename, join } from 'path';
import type { AuthUser } from 'src/auth/auth-user.type';
import { ProductQueryDto } from 'src/DTO/product-query.dto';
import { ProductDto } from 'src/DTO/product.dto';
import { Product } from 'src/entities/product';
import { UPLOADS_DIR } from 'src/products/config/image-upload.options';
import { Like, Repository } from 'typeorm';

export const PRODUCTS_PER_PAGE = 10;

export interface ProductPage {
  products: Product[];
  total: number;
  page: number;
  totalPages: number;
}

/** `%` and `_` are wildcards in LIKE, so escape them to search for them. */
function escapeLike(text: string): string {
  return text.replace(/[\\%_]/g, '\\$&');
}

@Injectable()
export class ProductService {
  private readonly logger = new Logger(ProductService.name);

  constructor(
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
  ) {}

  async addProduct(
    productDto: ProductDto,
    owner: Pick<AuthUser, 'id'>,
  ): Promise<Product> {
    const { name, price, image } = productDto;
    const product = this.productRepository.create({
      name,
      price,
      image,
      ownerId: owner.id,
    });
    return await this.productRepository.save(product);
  }

  async getProducts({ search, page }: ProductQueryDto): Promise<ProductPage> {
    const where = search ? { name: Like(`%${escapeLike(search)}%`) } : {};

    const total = await this.productRepository.count({ where });
    const totalPages = Math.max(1, Math.ceil(total / PRODUCTS_PER_PAGE));
    // A page past the end, such as an old link, shows the last page instead.
    const currentPage = Math.min(page, totalPages);

    const products = await this.productRepository.find({
      where,
      relations: { owner: true },
      // List the fields so the owner's password hash is never loaded.
      select: {
        id: true,
        name: true,
        price: true,
        image: true,
        ownerId: true,
        owner: { id: true, username: true },
      },
      // The id decides between equal prices. Without it, a product could show
      // up on two pages, or on none.
      order: { price: 'ASC', id: 'ASC' },
      skip: (currentPage - 1) * PRODUCTS_PER_PAGE,
      take: PRODUCTS_PER_PAGE,
    });

    return { products, total, page: currentPage, totalPages };
  }

  async getProductById(id: number): Promise<Product> {
    const product = await this.productRepository.findOne({ where: { id } });
    if (!product) {
      throw new NotFoundException(`Product with ID ${id} not found`);
    }
    return product;
  }

  async updateProduct(
    id: number,
    productDto: ProductDto,
  ): Promise<Product | null> {
    const product = await this.productRepository.findOne({ where: { id } });
    if (!product) {
      throw new NotFoundException(`Product with ID ${id} not found`);
    }
    const previousImage = product.image;
    product.name = productDto.name;
    product.price = productDto.price;
    if (productDto.image) {
      product.image = productDto.image;
    }
    const updatedProduct = await this.productRepository.save(product);
    if (previousImage && previousImage !== updatedProduct.image) {
      await this.deleteImage(previousImage);
    }
    return updatedProduct;
  }

  async deleteProduct(id: number): Promise<boolean> {
    const product = await this.productRepository.findOne({ where: { id } });
    if (!product) {
      throw new NotFoundException(`Product with ID ${id} not found`);
    }
    const result = await this.productRepository.remove(product);
    if (product.image) {
      await this.deleteImage(product.image);
    }
    return result ? true : false;
  }

  /** A leftover file is harmless, so a failure is logged instead of thrown. */
  private async deleteImage(image: string): Promise<void> {
    try {
      await rm(join(UPLOADS_DIR, basename(image)), { force: true });
    } catch (error) {
      this.logger.warn(`Could not delete image ${image}: ${String(error)}`);
    }
  }
}
