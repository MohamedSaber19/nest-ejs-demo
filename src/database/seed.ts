import { NestFactory } from '@nestjs/core';
import { getRepositoryToken } from '@nestjs/typeorm';
import { copyFile, mkdir } from 'fs/promises';
import { extname, join } from 'path';
import { AppModule } from 'src/app.module';
import { Product } from 'src/entities/product';
import { UPLOADS_DIR } from 'src/products/config/image-upload.options';
import { ProductService } from 'src/products/service/product/product.service';
import { UserService } from 'src/user/service/user.service';
import type { Repository } from 'typeorm';

const DEMO_PASSWORD = 'password123';
const DEMO_USERS = ['alice', 'bob', 'carol'];

// Some prices repeat on purpose, to test sorting across pages.
const DEMO_PRODUCTS: { name: string; price: number; image?: string }[] = [
  { name: 'Red Apple', price: 3, image: 'apple.jpg' },
  { name: 'Green Apple', price: 3, image: 'apple.jpg' },
  { name: 'Gala Apple', price: 3.5, image: 'apple.jpg' },
  { name: 'Fuji Apple', price: 4, image: 'apple.jpg' },
  { name: 'Honeycrisp Apple', price: 5.25, image: 'apple.jpg' },
  { name: 'Organic Apple', price: 6, image: 'apple.jpg' },
  { name: 'Yellow Banana', price: 1.5, image: 'banana.webp' },
  { name: 'Baby Banana', price: 2, image: 'banana.webp' },
  { name: 'Red Banana', price: 3, image: 'banana.webp' },
  { name: 'Organic Banana', price: 2.75, image: 'banana.webp' },
  { name: 'Banana Bunch', price: 5, image: 'banana.webp' },
  { name: 'Dried Banana', price: 6, image: 'banana.webp' },
  { name: 'Alphonso Mango', price: 9, image: 'mango.jpeg' },
  { name: 'Green Mango', price: 5, image: 'mango.jpeg' },
  { name: 'Honey Mango', price: 7.5, image: 'mango.jpeg' },
  { name: 'Organic Mango', price: 9, image: 'mango.jpeg' },
  { name: 'Dried Mango', price: 8, image: 'mango.jpeg' },
  { name: 'Mango Box', price: 24, image: 'mango.jpeg' },
  { name: 'Gold Pineapple', price: 8, image: 'pineapple.avif' },
  { name: 'Baby Pineapple', price: 5, image: 'pineapple.avif' },
  { name: 'Organic Pineapple', price: 11, image: 'pineapple.avif' },
  { name: 'Dried Pineapple', price: 8, image: 'pineapple.avif' },
  { name: 'Pink Pineapple', price: 30, image: 'pineapple.avif' },
  { name: 'Pineapple Box', price: 28, image: 'pineapple.avif' },
  { name: 'Orange Juice', price: 5 },
  { name: '100% Grape Juice', price: 6 },
  { name: 'Strawberry Basket', price: 7.5 },
  { name: 'Watermelon', price: 12 },
  { name: 'Fruit Salad', price: 9 },
  { name: 'Gift Basket with Seasonal Fruit and a Card', price: 45 },
];

/** Every product gets its own copy, because deleting it deletes its image. */
async function copyImage(productName: string, image: string): Promise<string> {
  const slug = productName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const filename = `seed-${slug}${extname(image)}`;
  await mkdir(UPLOADS_DIR, { recursive: true });
  await copyFile(join('public', 'images', image), join(UPLOADS_DIR, filename));
  return filename;
}

async function seed() {
  // The demo accounts have a publicly known password.
  if (process.env.NODE_ENV === 'production') {
    throw new Error('Do not seed demo data in production.');
  }

  // Starts Nest without a web server, so the real services can be used.
  const app = await NestFactory.createApplicationContext(AppModule, {
    logger: ['error', 'warn'],
  });
  try {
    const userService = app.get(UserService, { strict: false });
    const productService = app.get(ProductService, { strict: false });
    const productRepository = app.get<Repository<Product>>(
      getRepositoryToken(Product),
      { strict: false },
    );

    const owners: { id: number; username: string }[] = [];
    for (const username of DEMO_USERS) {
      owners.push(
        (await userService.findAuthUser(username)) ??
          (await userService.createUser({ username, password: DEMO_PASSWORD })),
      );
    }

    let added = 0;
    for (const [index, { name, price, image }] of DEMO_PRODUCTS.entries()) {
      const owner = owners[index % owners.length];
      // Skip what is already there, so seeding twice adds nothing.
      if (await productRepository.existsBy({ name, ownerId: owner.id })) {
        continue;
      }
      await productService.addProduct(
        { name, price, image: image && (await copyImage(name, image)) },
        owner,
      );
      added++;
    }
    console.log(
      `Added ${added} products for ${DEMO_USERS.join(', ')} (password of new accounts: ${DEMO_PASSWORD}).`,
    );
  } finally {
    await app.close();
  }
}

seed().catch((error) => {
  console.error('Seeding failed:', error);
  process.exitCode = 1;
});
