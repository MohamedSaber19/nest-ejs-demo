import { NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { rm } from 'fs/promises';
import { Product } from 'src/entities/product';
import { Like } from 'typeorm';
import { ProductService } from './product.service';

jest.mock('fs/promises', () => ({
  ...jest.requireActual<typeof import('fs/promises')>('fs/promises'),
  rm: jest.fn(),
}));

describe('ProductService', () => {
  const repository = {
    count: jest.fn(),
    find: jest.fn().mockResolvedValue([]),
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

  describe('getProducts', () => {
    it('asks for the right slice of the list', async () => {
      repository.count.mockResolvedValue(25);

      const result = await service.getProducts({ search: '', page: 2 });

      expect(result).toMatchObject({ total: 25, page: 2, totalPages: 3 });
      expect(repository.find).toHaveBeenCalledWith(
        expect.objectContaining({ where: {}, skip: 10, take: 10 }),
      );
    });

    it('shows the last page when the page is past the end', async () => {
      repository.count.mockResolvedValue(25);

      const result = await service.getProducts({ search: '', page: 99 });

      expect(result.page).toBe(3);
      expect(repository.find).toHaveBeenCalledWith(
        expect.objectContaining({ skip: 20 }),
      );
    });

    it('has one empty page when nothing matches', async () => {
      repository.count.mockResolvedValue(0);

      await expect(
        service.getProducts({ search: 'zzz', page: 1 }),
      ).resolves.toEqual({ products: [], total: 0, page: 1, totalPages: 1 });
    });

    it('searches for % and _ as normal characters', async () => {
      repository.count.mockResolvedValue(0);

      await service.getProducts({ search: '50%_off', page: 1 });

      expect(repository.count).toHaveBeenCalledWith({
        where: { name: Like('%50\\%\\_off%') },
      });
    });
  });
});
