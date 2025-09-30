import { Request, Response } from 'express';
import { ProductStore, Product } from '../models/product';

const store = new ProductStore();

// Get all products
export const index = async (_req: Request, res: Response): Promise<Response> => {
  try {
    const products: Product[] = await store.index();
    return res.json(products);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unexpected error';
    return res.status(400).json({ error: message });
  }
};

// Get a single product by ID
export const show = async (req: Request, res: Response): Promise<Response> => {
  try {
    const id: number = parseInt(req.params.id, 10);

    if (isNaN(id)) {
      return res.status(400).json({ error: 'Product ID must be a number' });
    }

    const product: Product | null = await store.show(id);
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    return res.json(product);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unexpected error';
    return res.status(400).json({ error: message });
  }
};

// Create new product
export const create = async (req: Request, res: Response): Promise<Response> => {
  try {
    const product: Product = {
      name: req.body.name,
      price: req.body.price,
      category: req.body.category,
    };

    if (!product.name || !product.price) {
      return res.status(400).json({ error: 'Name and price are required' });
    }

    const newProduct: Product = await store.create(product);
    return res.json(newProduct);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unexpected error';
    return res.status(400).json({ error: message });
  }
};

// Get products by category
export const getByCategory = async (req: Request, res: Response): Promise<Response> => {
  try {
    const category: string = req.params.category;

    if (!category) {
      return res.status(400).json({ error: 'Category is required' });
    }

    const products: Product[] = await store.getByCategory(category);
    return res.json(products);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unexpected error';
    return res.status(400).json({ error: message });
  }
};

// Get top products
export const getTopProducts = async (_req: Request, res: Response): Promise<Response> => {
  try {
    const topProducts: { product_id: number, product_name: string, total_quantity: number }[] = await store.getTopProducts();
    return res.json(topProducts);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unexpected error';
    return res.status(400).json({ error: message });
  }
};
