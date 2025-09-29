import client from '../database';

export type Product = {
  id?: number;
  name: string;
  price: number;
  category?: string;
};

export class ProductStore {
  // Index - get all products
  async index(): Promise<Product[]> {
    try {
      const conn = await client.connect();
      const sql = 'SELECT id, name, price, category FROM products';
      const result = await conn.query(sql);
      conn.release();
      
      // Convert price to number
      return result.rows.map(row => ({
        id: row.id,
        name: row.name,
        price: parseFloat(row.price),
        category: row.category
      }));
    } catch (err) {
      throw new Error(`Cannot get products: ${err}`);
    }
  }

  // Show - get specific product by id
  async show(id: number): Promise<Product> {
    try {
      const conn = await client.connect();
      const sql = 'SELECT id, name, price, category FROM products WHERE id=($1)';
      const result = await conn.query(sql, [id]);
      conn.release();
      
      if (result.rows.length === 0) {
        throw new Error(`Product with id ${id} not found`);
      }
      
      const product = result.rows[0];
      return {
        id: product.id,
        name: product.name,
        price: parseFloat(product.price),
        category: product.category
      };
    } catch (err) {
      throw new Error(`Cannot find product ${id}: ${err}`);
    }
  }

  // Create - create new product
  async create(p: Product): Promise<Product> {
    try {
      const conn = await client.connect();
      const sql = 'INSERT INTO products (name, price, category) VALUES($1, $2, $3) RETURNING id, name, price, category';
      const result = await conn.query(sql, [p.name, p.price, p.category]);
      conn.release();
      
      const product = result.rows[0];
      return {
        id: product.id,
        name: product.name,
        price: parseFloat(product.price),
        category: product.category
      };
    } catch (err) {
      throw new Error(`Cannot create product: ${err}`);
    }
  }

  // Get products by category
  async getByCategory(category: string): Promise<Product[]> {
    try {
      const conn = await client.connect();
      const sql = 'SELECT id, name, price, category FROM products WHERE category=($1)';
      const result = await conn.query(sql, [category]);
      conn.release();
      
      return result.rows.map(row => ({
        id: row.id,
        name: row.name,
        price: parseFloat(row.price),
        category: row.category
      }));
    } catch (err) {
      throw new Error(`Cannot get products by category ${category}: ${err}`);
    }
  }

  // Get top 5 most popular products
  async getTopProducts(): Promise<{product_id: number, product_name: string, total_quantity: number}[]> {
    try {
      const conn = await client.connect();
      const sql = `
        SELECT p.id as product_id, p.name as product_name, SUM(op.quantity) as total_quantity
        FROM order_products op
        JOIN products p ON op.product_id = p.id
        JOIN orders o ON op.order_id = o.id
        WHERE o.status = 'complete'
        GROUP BY p.id, p.name
        ORDER BY total_quantity DESC
        LIMIT 5
      `;
      const result = await conn.query(sql);
      conn.release();
      return result.rows;
    } catch (err) {
      throw new Error(`Cannot get top products: ${err}`);
    }
  }
}