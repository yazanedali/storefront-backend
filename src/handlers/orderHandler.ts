import { Request, Response } from 'express';
import { OrderStore, OrderWithProducts } from '../models/order';

const store = new OrderStore();

export const getCurrentOrderByUser = async (req: Request, res: Response) => {
  try {
    const userId = parseInt(req.params.user_id);
    
    if (!userId) {
      return res.status(400).json({ error: 'User ID is required' });
    }

    const order = await store.getCurrentOrderByUser(userId);
    
    if (!order) {
      return res.status(404).json({ error: 'No active order found for this user' });
    }

    res.json(order);
  } catch (err) {
    res.status(400).json({ error: err });
  }
};

export const getCompletedOrdersByUser = async (req: Request, res: Response) => {
  try {
    const userId = parseInt(req.params.user_id);
    
    if (!userId) {
      return res.status(400).json({ error: 'User ID is required' });
    }

    const orders = await store.getCompletedOrdersByUser(userId);
    res.json(orders);
  } catch (err) {
    res.status(400).json({ error: err });
  }
};

export const create = async (req: Request, res: Response) => {
  try {
    const order = {
      user_id: req.body.user_id,
      status: req.body.status || 'active',
    };

    if (!order.user_id) {
      return res.status(400).json({ error: 'User ID is required' });
    }

    const newOrder = await store.create(order);
    res.json(newOrder);
  } catch (err) {
    res.status(400).json({ error: err });
  }
};

export const addProduct = async (req: Request, res: Response) => {
  try {
    const orderProduct = {
      order_id: parseInt(req.params.order_id),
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

    const result = await store.addProduct(orderProduct);
    res.json(result);
  } catch (err) {
    res.status(400).json({ error: err });
  }
};