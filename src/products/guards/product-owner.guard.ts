import {
  BadRequestException,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import type { Request } from 'express';
import { canEditProduct } from 'src/products/policies/can-edit-product';
import { ProductService } from 'src/products/service/product/product.service';

/**
 * Lets only the owner or an admin reach routes with a product `:id`.
 * Runs after the global AuthGuard, so there is always a user.
 */
@Injectable()
export class ProductOwnerGuard implements CanActivate {
  constructor(private readonly productService: ProductService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<Request<{ id: string }>>();

    // Guards run before pipes, so ParseIntPipe has not checked the id yet.
    if (!/^\d+$/.test(req.params.id)) {
      throw new BadRequestException('The product ID must be a number.');
    }
    const product = await this.productService.getProductById(
      Number(req.params.id),
    );

    if (!req.user || !canEditProduct(req.user, product)) {
      throw new ForbiddenException('You can only change your own products.');
    }
    return true;
  }
}
