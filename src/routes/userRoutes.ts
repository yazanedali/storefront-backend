import express from 'express';
import {
  index,
  show,
  create,
  authenticate,
} from '../handlers/userHandler';
import { verifyAuthToken } from '../middleware/auth';

const router = express.Router();

// Public routes
router.post('/', create); // Create user (no token required for registration)
router.post('/authenticate', authenticate); // Login

// Protected routes (token required)
router.get('/', verifyAuthToken, index);
router.get('/:id', verifyAuthToken, show);

export default router;