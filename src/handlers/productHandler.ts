import { Request, Response } from 'express';
import { ProductStore, Product } from '../models/product';

const store = new ProductStore();

export const index = async (_req: Request, res: Response) => {
  try {
    const products = await store.index();
    res.json(products);
  } catch (err) {
    res.status(400).json({ error: err });
  }
};

export const show = async (req: Request, res: Response) => {
  try {
    const product = await store.show(parseInt(req.params.id));
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }
    res.json(product);
  } catch (err) {
    res.status(400).json({ error: err });
  }
};

export const create = async (req: Request, res: Response) => {
  try {
    const product: Product = {
      name: req.body.name,
      price: req.body.price,
      category: req.body.category,
    };

    // Validation
    if (!product.name || !product.price) {
      return res.status(400).json({ error: 'Name and price are required' });
    }

    const newProduct = await store.create(product);
    res.json(newProduct);
  } catch (err) {
    res.status(400).json({ error: err });
  }
};

export const getByCategory = async (req: Request, res: Response) => {
  try {
    const products = await store.getByCategory(req.params.category);
    res.json(products);
  } catch (err) {
    res.status(400).json({ error: err });
  }
};

export const getTopProducts = async (_req: Request, res: Response) => {
  try {
    const topProducts = await store.getTopProducts();
    res.json(topProducts);
  } catch (err) {
    res.status(400).json({ error: err });
  }
};