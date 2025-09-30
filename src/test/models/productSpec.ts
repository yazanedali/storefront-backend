import { ProductStore, Product } from '../../models/product';
import { pool } from '../helpers/test_helper';

const store = new ProductStore();

describe('Product Model', () => {
  beforeAll(async () => {
    await pool.query('DELETE FROM products');
  });

  afterEach(async () => {
    await pool.query('DELETE FROM products');
  });

it('should create a product', async () => {
  const product: Product = {
    name: 'Test Product',
    price: 99.99,
    category: 'Test Category',
  };

  const result = await store.create(product);

  expect(result).toEqual({
    id: jasmine.any(Number),
    name: 'Test Product',
    price: 99.99,
    category: 'Test Category',
  });
});

  it('should get all products', async () => {
    const product1: Product = {
      name: 'Product 1',
      price: 10.99,
      category: 'Category A',
    };

    const product2: Product = {
      name: 'Product 2',
      price: 20.99,
      category: 'Category B',
    };

    await store.create(product1);
    await store.create(product2);

    const products = await store.index();

    expect(products.length).toBe(2);
    expect(products[0].name).toBe('Product 1');
    expect(products[1].name).toBe('Product 2');
  });

it('should get product by id', async () => {
  const product: Product = {
    name: 'Test Product',
    price: 99.99,
    category: 'Test Category',
  };

  const newProduct = await store.create(product);
  const foundProduct = await store.show(newProduct.id as number);

  expect(foundProduct).toEqual({
    id: newProduct.id,
    name: 'Test Product',
    price: 99.99,
    category: 'Test Category',
  });
});

  it('should get products by category', async () => {
    const product1: Product = {
      name: 'Product A',
      price: 10.99,
      category: 'Electronics',
    };

    const product2: Product = {
      name: 'Product B',
      price: 20.99,
      category: 'Electronics',
    };

    const product3: Product = {
      name: 'Product C',
      price: 15.99,
      category: 'Books',
    };

    await store.create(product1);
    await store.create(product2);
    await store.create(product3);

    const electronics = await store.getByCategory('Electronics');

    expect(electronics.length).toBe(2);
    expect(electronics[0].category).toBe('Electronics');
    expect(electronics[1].category).toBe('Electronics');
  });

  it('should return empty array for non-existing category', async () => {
    const product: Product = {
      name: 'Test Product',
      price: 99.99,
      category: 'Electronics',
    };

    await store.create(product);

    const result = await store.getByCategory('NonExistingCategory');

    expect(result).toEqual([]);
  });

  it('should get top 5 popular products', async () => {
    // This test might need more setup with orders and order_products
    const topProducts = await store.getTopProducts();

    expect(topProducts).toEqual(jasmine.any(Array));
    expect(topProducts.length).toBeLessThanOrEqual(5);
  });

it('should handle product without category', async (): Promise<void> => {
  const product: Product = {
    name: 'Product Without Category',
    price: 15.99,
  };

  const result: Product = await store.create(product);

  expect(result.name).toBe('Product Without Category');
  expect(result.price).toBeCloseTo(15.99, 2);
  expect(result.category).toBeNull(); // الآن سيكون null
});

  it('should not create product without name', async (): Promise<void> => {
    const product: any = {
      price: 15.99,
      category: 'Test',
    };

    try {
      await store.create(product);
      fail('Should have thrown an error');
    } catch (error) {
      expect(error).toBeDefined();
    }
  });

  it('should not create product without price', async (): Promise<void> => {
    const product: any = {
      name: 'Test Product',
      category: 'Test',
    };

    try {
      await store.create(product);
      fail('Should have thrown an error');
    } catch (error) {
      expect(error).toBeDefined();
    }
  });
});