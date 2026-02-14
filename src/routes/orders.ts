import express from 'express';
import {
  createOrder,
  getAllOrders,
  getOrderById,
  updateOrderStatus,
  getOrderStats
} from '../controllers/orderController';
import { adminAuth } from '../middleware/adminAuth';

const router = express.Router();

// Public routes
router.post('/', createOrder);
router.get('/:id', getOrderById);

// Admin routes
router.get('/', adminAuth, getAllOrders);
router.put('/:id/status', adminAuth, updateOrderStatus);
router.get('/stats/summary', adminAuth, getOrderStats);

export default router;