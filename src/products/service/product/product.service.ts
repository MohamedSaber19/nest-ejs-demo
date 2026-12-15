import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ProductDto } from 'src/DTO/product.dto';
import { Product } from 'src/entities/product';
import { Repository } from 'typeorm';

@Injectable()
export class ProductService {
  constructor(
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
  ) {}

  async addProduct(productDto: ProductDto): Promise<Product> {
    const { name, price, image } = productDto;
    const product = this.productRepository.create({ name, price, image });
    return await this.productRepository.save(product);
  }

  async getAllProducts(): Promise<Product[]> {
    return this.productRepository.find({
      order: {
        price: 'ASC',
      },
    });
  }

  async getProductById(id: number): Promise<Product | null> {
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
    console.log('update', productDto);
    product.name = productDto.name;
    product.price = productDto.price;
    if (productDto.image) {
      product.image = productDto.image;
    }
    return this.productRepository.save(product);
  }

  async deleteProduct(id: number): Promise<boolean> {
    const product = await this.productRepository.findOne({ where: { id } });
    if (!product) {
      throw new NotFoundException(`Product with ID ${id} not found`);
    }
    const result = await this.productRepository.remove(product);
    return result ? true : false;
  }
}
