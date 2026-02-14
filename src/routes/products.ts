import express from 'express';
import {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  getCategories,
  getFeaturedProducts
} from '../controllers/productController';
import { adminAuth } from '../middleware/adminAuth';
import { uploadProductImages, uploadProductUpdateImages } from '../utils/cloudinary';

const router = express.Router();

// Public routes
router.get('/', getAllProducts);
router.get('/categories', getCategories);
router.get('/featured', getFeaturedProducts);
router.get('/:id', getProductById);

// Admin routes - CREATE uses uploadProductImages
router.post('/', adminAuth, uploadProductImages, createProduct);

// Admin routes - UPDATE uses uploadProductUpdateImages
router.put('/:id', adminAuth, uploadProductUpdateImages, updateProduct);

router.delete('/:id', adminAuth, deleteProduct);

export default router;