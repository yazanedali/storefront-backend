import { Request, Response } from 'express';
import { OrderStore, Order, OrderProduct, OrderWithProducts } from '../models/order';

const store = new OrderStore();

// Get current active order by user
export const getCurrentOrderByUser = async (req: Request, res: Response): Promise<Response> => {
  try {
    const userId: number = parseInt(req.params.user_id, 10);

    if (isNaN(userId)) {
      return res.status(400).json({ error: 'User ID is required and must be a number' });
    }

    const order: OrderWithProducts | null = await store.getCurrentOrderByUser(userId);

    if (!order) {
      return res.status(404).json({ error: 'No active order found for this user' });
    }

    return res.json(order);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unexpected error';
    return res.status(400).json({ error: message });
  }
};

// Get completed orders by user
export const getCompletedOrdersByUser = async (req: Request, res: Response): Promise<Response> => {
  try {
    const userId: number = parseInt(req.params.user_id, 10);

    if (isNaN(userId)) {
      return res.status(400).json({ error: 'User ID is required and must be a number' });
    }

    const orders: OrderWithProducts[] = await store.getCompletedOrdersByUser(userId);
    return res.json(orders);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unexpected error';
    return res.status(400).json({ error: message });
  }
};

// Create new order
export const create = async (req: Request, res: Response): Promise<Response> => {
  try {
    const order: Order = {
      user_id: req.body.user_id,
      status: req.body.status || 'active',
    };

    if (!order.user_id) {
      return res.status(400).json({ error: 'User ID is required' });
    }

    const newOrder: Order = await store.create(order);
    return res.json(newOrder);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unexpected error';
    return res.status(400).json({ error: message });
  }
};

// Add product to an order
export const addProduct = async (req: Request, res: Response): Promise<Response> => {
  try {
    const orderProduct: OrderProduct = {
      order_id: parseInt(req.params.order_id, 10),
      product_id: req.body.product_id,
      quantity: req.body.quantity,
    };

    if (!orderProduct.order_id || !orderProduct.product_id || !orderProduct.quantity) {
      return res.status(400).json({
        error: 'Order ID, product ID and quantity are required'
      });
    }

    if (orderProduct.quantity <= 0) {
      return res.status(400).json({
        error: 'Quantity must be greater than 0'
      });
    }

    const result: OrderProduct = await store.addProduct(orderProduct);
    return res.json(result);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unexpected error';
    return res.status(400).json({ error: message });
  }
};
