import { NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { rm } from 'fs/promises';
import { Product } from 'src/entities/product';
import { ProductService } from './product.service';

jest.mock('fs/promises', () => ({
  ...jest.requireActual<typeof import('fs/promises')>('fs/promises'),
  rm: jest.fn(),
}));

describe('ProductService', () => {
  const repository = {
    findOne: jest.fn(),
    save: jest.fn((product: Product) => Promise.resolve(product)),
    remove: jest.fn((product: Product) => Promise.resolve(product)),
  };
  let service: ProductService;

  beforeEach(async () => {
    jest.clearAllMocks();
    repository.findOne.mockResolvedValue({
      id: 1,
      name: 'Apple',
      price: 10,
      image: 'old.jpg',
    });
    const module = await Test.createTestingModule({
      providers: [
        ProductService,
        { provide: getRepositoryToken(Product), useValue: repository },
      ],
    }).compile();
    service = module.get(ProductService);
  });

  it('keeps the image when an update has no new one', async () => {
    const product = await service.updateProduct(1, { name: 'Pear', price: 5 });

    expect(product).toMatchObject({ name: 'Pear', price: 5, image: 'old.jpg' });
    expect(rm).not.toHaveBeenCalled();
  });

  it('deletes the old image when it is replaced', async () => {
    await service.updateProduct(1, {
      name: 'Pear',
      price: 5,
      image: 'new.jpg',
    });

    expect(rm).toHaveBeenCalledTimes(1);
    expect(rm).toHaveBeenCalledWith('public/uploads/old.jpg', { force: true });
  });

  it('deletes the image together with the product', async () => {
    await expect(service.deleteProduct(1)).resolves.toBe(true);

    expect(rm).toHaveBeenCalledWith('public/uploads/old.jpg', { force: true });
  });

  it('throws when the product does not exist', async () => {
    repository.findOne.mockResolvedValue(null);

    await expect(service.deleteProduct(99)).rejects.toThrow(NotFoundException);
  });
});
