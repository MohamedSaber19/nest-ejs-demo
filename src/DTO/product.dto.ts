import { IsNotEmpty, IsString, Min } from '@nestjs/class-validator';

export class ProductDto {
  @IsString()
  @IsNotEmpty({ message: 'Product name is required' })
  name!: string;

  @Min(0.01, { message: 'Price must be greater than 0' })
  price!: number;

  image?: string;
}
