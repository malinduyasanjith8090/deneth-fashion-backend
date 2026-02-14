import express from 'express';
import {
  getAllBanners,
  getActiveBanners,
  createBanner,
  updateBanner,
  deleteBanner,
  getSettings,
  updateSettings
} from '../controllers/bannerController';
import { adminAuth } from '../middleware/adminAuth';
import { uploadSingle } from '../utils/cloudinary';

const router = express.Router();

// Public routes
router.get('/active', getActiveBanners);
router.get('/settings', getSettings);

// Admin routes
router.get('/', adminAuth, getAllBanners);
router.post('/', adminAuth, uploadSingle, createBanner);
router.put('/:id', adminAuth, uploadSingle, updateBanner);
router.delete('/:id', adminAuth, deleteBanner);
router.put('/settings/update', adminAuth, updateSettings);

export default router;