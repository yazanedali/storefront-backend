import client from '../database';

export type Product = {
  id?: number;
  name: string;
  price: number;
  category?: string;
};

// Row returned directly from DB (price ممكن يجي كنص من PG)
type ProductRow = {
  id: number;
  name: string;
  price: string | number;
  category: string | null;
};

type TopProductRow = {
  product_id: number;
  product_name: string;
  total_quantity: number;
};

export class ProductStore {
  // Index - get all products
  async index(): Promise<Product[]> {
    try {
      const conn = await client.connect();
      const sql = 'SELECT id, name, price, category FROM products';
      const result = await conn.query<ProductRow>(sql);
      conn.release();
      
      return result.rows.map(row => ({
        id: row.id,
        name: row.name,
        price: typeof row.price === 'string' ? parseFloat(row.price) : row.price,
        category: row.category ?? undefined
      }));
    } catch (err) {
      throw new Error(`Cannot get products: ${(err as Error).message}`);
    }
  }

  // Show - get specific product by id
  async show(id: number): Promise<Product> {
    try {
      const conn = await client.connect();
      const sql = 'SELECT id, name, price, category FROM products WHERE id=($1)';
      const result = await conn.query<ProductRow>(sql, [id]);
      conn.release();
      
      if (result.rows.length === 0) {
        throw new Error(`Product with id ${id} not found`);
      }
      
      const product = result.rows[0];
      return {
        id: product.id,
        name: product.name,
        price: typeof product.price === 'string' ? parseFloat(product.price) : product.price,
        category: product.category ?? undefined
      };
    } catch (err) {
      throw new Error(`Cannot find product ${id}: ${(err as Error).message}`);
    }
  }

  // Create - create new product
async create(p: Product): Promise<Product> {
  try {
    const conn = await client.connect();
    const sql = 'INSERT INTO products (name, price, category) VALUES($1, $2, $3) RETURNING id, name, price, category';
    
    // تأكد من أن category تكون إما string أو null
    const categoryValue = p.category !== undefined ? p.category : null;
    
    const result = await conn.query(sql, [p.name, p.price, categoryValue]);
    conn.release();
    
    const product = result.rows[0];
    return {
      id: product.id,
      name: product.name,
      price: parseFloat(product.price),
      category: product.category // سيكون null إذا لم يتم توفير category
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
      const result = await conn.query<ProductRow>(sql, [category]);
      conn.release();
      
      return result.rows.map(row => ({
        id: row.id,
        name: row.name,
        price: typeof row.price === 'string' ? parseFloat(row.price) : row.price,
        category: row.category ?? undefined
      }));
    } catch (err) {
      throw new Error(`Cannot get products by category ${category}: ${(err as Error).message}`);
    }
  }

  // Get top 5 most popular products
  async getTopProducts(): Promise<TopProductRow[]> {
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
      const result = await conn.query<TopProductRow>(sql);
      conn.release();
      return result.rows;
    } catch (err) {
      throw new Error(`Cannot get top products: ${(err as Error).message}`);
    }
  }
}
