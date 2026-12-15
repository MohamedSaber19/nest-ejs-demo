import type { AuthUser } from 'src/auth/auth-user.type';
import { UserRole } from 'src/auth/user-role.enum';
import type { Product } from 'src/entities/product';

/**
 * The one place that decides who may change a product: its owner or an admin.
 * Products without an owner can only be changed by an admin.
 */
export function canEditProduct(
  user: AuthUser,
  product: Pick<Product, 'ownerId'>,
): boolean {
  return user.role === UserRole.Admin || product.ownerId === user.id;
}
