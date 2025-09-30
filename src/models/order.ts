import client from '../database';

export type Order = {
  id?: number;
  user_id: number;
  status: 'active' | 'complete';
  created_at?: Date;
};

export type OrderProduct = {
  order_id: number;
  product_id: number;
  quantity: number;
};

export type OrderWithProducts = Order & {
  products: {
    product_id: number;
    quantity: number;
    name?: string;
    price?: number;
  }[];
};

// Explicit row types returned by DB
type OrderRow = {
  id: number;
  user_id: number;
  status: 'active' | 'complete';
  created_at: Date;
};

type OrderProductRow = {
  order_id: number;
  product_id: number;
  quantity: number;
  name?: string;
  price?: number;
};

export class OrderStore {
  async getCurrentOrderByUser(userId: number): Promise<OrderWithProducts | null> {
    try {
      const conn = await client.connect();

      const orderSql = `
        SELECT * FROM orders 
        WHERE user_id = $1 AND status = $2 
        ORDER BY created_at DESC LIMIT 1
      `;
      const orderResult = await conn.query<OrderRow>(orderSql, [userId, 'active']);

      if (orderResult.rows.length === 0) {
        conn.release();
        return null;
      }

      const order = orderResult.rows[0];

      const productsSql = `
        SELECT op.product_id, op.quantity, p.name, p.price 
        FROM order_products op 
        JOIN products p ON op.product_id = p.id 
        WHERE op.order_id = $1
      `;
      const productsResult = await conn.query<OrderProductRow>(productsSql, [order.id]);

      conn.release();

      return {
        ...order,
        products: productsResult.rows
      };
    } catch (err) {
      throw new Error(`Cannot get current order for user ${userId}: ${(err as Error).message}`);
    }
  }

  async getCompletedOrdersByUser(userId: number): Promise<OrderWithProducts[]> {
    try {
      const conn = await client.connect();

      const ordersSql = `
        SELECT * FROM orders 
        WHERE user_id = $1 AND status = $2 
        ORDER BY created_at DESC
      `;
      const ordersResult = await conn.query<OrderRow>(ordersSql, [userId, 'complete']);

      const ordersWithProducts: OrderWithProducts[] = [];

      for (const order of ordersResult.rows) {
        const productsSql = `
          SELECT op.product_id, op.quantity, p.name, p.price 
          FROM order_products op 
          JOIN products p ON op.product_id = p.id 
          WHERE op.order_id = $1
        `;
        const productsResult = await conn.query<OrderProductRow>(productsSql, [order.id]);

        ordersWithProducts.push({
          ...order,
          products: productsResult.rows
        });
      }

      conn.release();
      return ordersWithProducts;
    } catch (err) {
      throw new Error(`Cannot get completed orders for user ${userId}: ${(err as Error).message}`);
    }
  }

  async create(order: Order): Promise<Order> {
    try {
      if (!order.user_id) {
        throw new Error('User ID is required');
      }

      const conn = await client.connect();
      const sql = 'INSERT INTO orders (user_id, status) VALUES($1, $2) RETURNING *';
      const result = await conn.query<OrderRow>(sql, [order.user_id, order.status]);
      conn.release();

      if (result.rows.length === 0) {
        throw new Error('Failed to create order');
      }

      return result.rows[0];
    } catch (err) {
      throw new Error(`Cannot create order: ${(err as Error).message}`);
    }
  }

  async addProduct(orderProduct: OrderProduct): Promise<OrderProduct> {
    try {
      const conn = await client.connect();

      const orderSql = 'SELECT * FROM orders WHERE id = $1 AND status = $2';
      const orderResult = await conn.query<OrderRow>(orderSql, [orderProduct.order_id, 'active']);

      if (orderResult.rows.length === 0) {
        throw new Error(`Order ${orderProduct.order_id} not found or not active`);
      }

      const sql = `
        INSERT INTO order_products (order_id, product_id, quantity) 
        VALUES($1, $2, $3) 
        RETURNING *
      `;
      const result = await conn.query<OrderProduct>(sql, [
        orderProduct.order_id,
        orderProduct.product_id,
        orderProduct.quantity
      ]);

      conn.release();
      return result.rows[0];
    } catch (err) {
      throw new Error(`Cannot add product to order: ${(err as Error).message}`);
    }
  }
}
