import express from 'express';
import { adminAuth } from '../middleware/adminAuth';
import Product from '../models/Product';
import Order from '../models/Order';
import Banner from '../models/Banner';

const router = express.Router();

// Admin verification endpoint
router.get('/verify', adminAuth, (req, res) => {
  res.json({ success: true, message: 'Admin authenticated' });
});

// Admin dashboard stats
router.get('/dashboard', adminAuth, async (req, res) => {
  try {
    const totalProducts = await Product.countDocuments();
    const totalOrders = await Order.countDocuments();
    
    const pendingOrders = await Order.countDocuments({ status: 'Pending' });
    
    const totalRevenue = await Order.aggregate([
      { $match: { status: { $ne: 'Cancelled' } } },
      { $group: { _id: null, total: { $sum: '$total' } } }
    ]);
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayOrders = await Order.countDocuments({ createdAt: { $gte: today } });
    
    const lowStockProducts = await Product.countDocuments({ 
      stockQuantity: { $lt: 10 },
      inStock: true 
    });
    
    res.json({
      success: true,
      stats: {
        totalProducts,
        totalOrders,
        pendingOrders,
        totalRevenue: totalRevenue[0]?.total || 0,
        todayOrders,
        lowStockProducts
      }
    });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Admin login
router.post('/login', (req, res) => {
  const { username, password } = req.body;
  
  // Simple admin authentication
  if (username === process.env.ADMIN_USERNAME && password === process.env.ADMIN_PASSWORD) {
    res.json({ 
      success: true, 
      message: 'Login successful',
      token: 'admin-token-dummy', // In production, use JWT
      user: {
        username: 'admin',
        role: 'admin'
      }
    });
  } else {
    res.status(401).json({ 
      success: false, 
      message: 'Invalid credentials' 
    });
  }
});

export default router;