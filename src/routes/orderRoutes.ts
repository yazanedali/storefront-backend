import express from 'express';
import {
  getCurrentOrderByUser,
  getCompletedOrdersByUser,
  create,
  addProduct,
} from '../handlers/orderHandler';
import { verifyAuthToken } from '../middleware/auth';

const router = express.Router();

// Protected routes (token required)
router.get('/current/:user_id', verifyAuthToken, getCurrentOrderByUser);
router.get('/completed/:user_id', verifyAuthToken, getCompletedOrdersByUser);
router.post('/', verifyAuthToken, create);
router.post('/:order_id/products', verifyAuthToken, addProduct);

export default router;