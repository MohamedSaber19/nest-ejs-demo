import {
  BadRequestException,
  ExecutionContext,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import type { AuthUser } from 'src/auth/auth-user.type';
import { UserRole } from 'src/auth/user-role.enum';
import { ProductService } from 'src/products/service/product/product.service';
import { ProductOwnerGuard } from './product-owner.guard';

describe('ProductOwnerGuard', () => {
  const alice = { id: 1, username: 'alice', role: UserRole.User };
  const bob = { id: 2, username: 'bob', role: UserRole.User };
  const admin = { id: 3, username: 'admin', role: UserRole.Admin };

  // Product 10 belongs to Alice, product 20 has no owner.
  const owners: Record<number, number | null> = { 10: alice.id, 20: null };
  const guard = new ProductOwnerGuard({
    getProductById: (id: number) =>
      id in owners
        ? Promise.resolve({ ownerId: owners[id] })
        : Promise.reject(new NotFoundException()),
  } as unknown as ProductService);

  function check(user: AuthUser | undefined, id: string) {
    return guard.canActivate({
      switchToHttp: () => ({ getRequest: () => ({ user, params: { id } }) }),
    } as unknown as ExecutionContext);
  }

  it.each([
    ['the owner', alice, '10'],
    ['an admin', admin, '10'],
    ['an admin, when there is no owner', admin, '20'],
  ])('allows %s', async (_case, user, id) => {
    await expect(check(user, id)).resolves.toBe(true);
  });

  it.each([
    ['another user', bob, '10'],
    ['a user, when there is no owner', alice, '20'],
    ['a logged-out visitor', undefined, '10'],
  ])('rejects %s', async (_case, user, id) => {
    await expect(check(user, id)).rejects.toThrow(ForbiddenException);
  });

  it('reports a missing product and an invalid id', async () => {
    await expect(check(alice, '99')).rejects.toThrow(NotFoundException);
    await expect(check(alice, 'abc')).rejects.toThrow(BadRequestException);
  });
});
