import { OrderStore, Order, OrderProduct, OrderWithProducts } from '../../models/order';
import { UserStore, User } from '../../models/user';
import { ProductStore, Product } from '../../models/product';
import { pool } from '../helpers/test_helper';

const orderStore = new OrderStore();
const userStore = new UserStore();
const productStore = new ProductStore();

describe('Order Model', () => {
  let userId: number;
  let productId: number;
  let productId2: number;

  beforeAll(async () => {
    // Clear all tables
    await pool.query('DELETE FROM order_products');
    await pool.query('DELETE FROM orders');
    await pool.query('DELETE FROM products');
    await pool.query('DELETE FROM users');

    // Create test user
    const user = await userStore.create({
      firstName: 'Test',
      lastName: 'User',
      password: 'password123',
    });
    userId = user.id as number;

    // Create test products
    const product1 = await productStore.create({
      name: 'Test Product 1',
      price: 99.99,
      category: 'Electronics',
    });
    productId = product1.id as number;

    const product2 = await productStore.create({
      name: 'Test Product 2',
      price: 49.99,
      category: 'Books',
    });
    productId2 = product2.id as number;
  });

  afterEach(async () => {
    await pool.query('DELETE FROM order_products');
    await pool.query('DELETE FROM orders');
  });

  afterAll(async () => {
    await pool.query('DELETE FROM order_products');
    await pool.query('DELETE FROM orders');
    await pool.query('DELETE FROM products');
    await pool.query('DELETE FROM users');
  });

  it('should create an order', async () => {
    const order: Order = {
      user_id: userId,
      status: 'active',
    };

    const result = await orderStore.create(order);

    expect(result).toEqual({
      id: jasmine.any(Number),
      user_id: userId,
      status: 'active',
      created_at: jasmine.any(Date),
    });
  });

  it('should add product to order', async () => {
  const order: Order = {
    user_id: userId,
    status: 'active',
  };

  const newOrder = await orderStore.create(order);

  // تأكد إنه الـ id موجود
  if (!newOrder.id) {
    fail('Order ID should not be undefined');
    return;
  }

  const orderProduct: OrderProduct = {
    order_id: newOrder.id,
    product_id: productId,
    quantity: 2,
  };

  const result = await orderStore.addProduct(orderProduct);

  expect(result).toEqual({
    order_id: newOrder.id,
    product_id: productId,
    quantity: 2,
  });
});

it('should get current order by user', async () => {
  const order: Order = {
    user_id: userId,
    status: 'active',
  };

  const newOrder = await orderStore.create(order);

  await orderStore.addProduct({
    order_id: newOrder.id as number,
    product_id: productId,
    quantity: 3,
  });

  await orderStore.addProduct({
    order_id: newOrder.id as number,
    product_id: productId2,
    quantity: 1,
  });

  const currentOrder = await orderStore.getCurrentOrderByUser(userId);

  expect(currentOrder).toEqual(
    jasmine.objectContaining({
      id: newOrder.id,
      user_id: userId,
      status: 'active',
      products: jasmine.arrayContaining([
        jasmine.objectContaining({
          product_id: productId,
          quantity: 3,
          name: 'Test Product 1',
          price: '99.99',
        }),
        jasmine.objectContaining({
          product_id: productId2,
          quantity: 1,
          name: 'Test Product 2', 
          price: '49.99',
        }),
      ]),
    })
  );

  // تأكد من عدد الـ products
  expect(currentOrder?.products.length).toBe(2);
  // تأكد من الـ created_at موجود
  expect(currentOrder?.created_at).toBeDefined();
});

  it('should return null when no active order exists', async () => {
    const currentOrder = await orderStore.getCurrentOrderByUser(999); // Non-existing user

    expect(currentOrder).toBeNull();
  });

it('should get completed orders by user', async () => {
  // Create an active order first and add products
  const activeOrder: Order = {
    user_id: userId,
    status: 'active',
  };

  const newActiveOrder = await orderStore.create(activeOrder);
  
  // Add product to active order
  await orderStore.addProduct({
    order_id: newActiveOrder.id as number,
    product_id: productId,
    quantity: 1,
  });

  // Now complete the order
  await pool.query('UPDATE orders SET status = $1 WHERE id = $2', ['complete', newActiveOrder.id]);

  const completedOrders = await orderStore.getCompletedOrdersByUser(userId);

  expect(completedOrders.length).toBe(1);
  expect(completedOrders[0].status).toBe('complete');
  expect(completedOrders[0].products[0].product_id).toBe(productId);
});

  it('should return empty array when no completed orders exist', async () => {
    const completedOrders = await orderStore.getCompletedOrdersByUser(999); // Non-existing user

    expect(completedOrders).toEqual([]);
  });

  it('should not add product to non-existing order', async () => {
    const orderProduct: OrderProduct = {
      order_id: 999, // Non-existing order
      product_id: productId,
      quantity: 2,
    };

    try {
      await orderStore.addProduct(orderProduct);
      fail('Should have thrown an error');
    } catch (error) {
      expect(error).toBeDefined();
      expect((error as Error).message).toContain('not found or not active');
    }
  });

  it('should not add product to completed order', async () => {
    const completedOrder: Order = {
      user_id: userId,
      status: 'complete',
    };

    const newOrder = await orderStore.create(completedOrder);

    const orderProduct: OrderProduct = {
      order_id: newOrder.id as number,
      product_id: productId,
      quantity: 2,
    };

    try {
      await orderStore.addProduct(orderProduct);
      fail('Should have thrown an error');
    } catch (error) {
      expect(error).toBeDefined();
      expect((error as Error).message).toContain('not found or not active');
    }
  });

  it('should handle multiple orders for same user', async () => {
    // Create first order
    const order1: Order = {
      user_id: userId,
      status: 'active',
    };
    const newOrder1 = await orderStore.create(order1);

    // Create second order (should be the current one)
    const order2: Order = {
      user_id: userId,
      status: 'active',
    };
    const newOrder2 = await orderStore.create(order2);

    const currentOrder = await orderStore.getCurrentOrderByUser(userId);

    expect(currentOrder?.id).toBe(newOrder2.id); // Should return the latest order
  });

  it('should not create order without user_id', async () => {
    const order: any = {
      status: 'active',
    };

    try {
      await orderStore.create(order);
      fail('Should have thrown an error');
    } catch (error) {
      expect(error).toBeDefined();
    }
  });

  it('should not add product with invalid quantity', async () => {
    const order: Order = {
      user_id: userId,
      status: 'active',
    };

    const newOrder = await orderStore.create(order);

    const orderProduct: any = {
      order_id: newOrder.id as number,
      product_id: productId,
      quantity: 0, // Invalid quantity
    };

    try {
      await orderStore.addProduct(orderProduct);
      fail('Should have thrown an error');
    } catch (error) {
      expect(error).toBeDefined();
    }
  });
});