import { Request, Response } from 'express';
import Banner from '../models/Banner';
import Settings from '../models/Settings';
import { getPublicIdFromUrl, deleteFromCloudinary } from '../utils/cloudinary';

// Get all banners
export const getAllBanners = async (req: Request, res: Response) => {
  try {
    const banners = await Banner.find().sort({ position: 1 });
    res.json({ success: true, banners });
  } catch (error) {
    console.error('Get banners error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// Get active banners
export const getActiveBanners = async (req: Request, res: Response) => {
  try {
    const banners = await Banner.find({ isActive: true }).sort({ position: 1 });
    res.json({ success: true, banners });
  } catch (error) {
    console.error('Get active banners error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// Create banner
export const createBanner = async (req: Request, res: Response) => {
  try {
    const file = req.file as any;
    
    if (!file) {
      return res.status(400).json({ success: false, message: 'Image is required' });
    }
    
    // Cloudinary already uploaded the file via middleware
    const bannerData = {
      ...req.body,
      image: file.path, // Cloudinary URL
      position: Number(req.body.position) || 0,
      isActive: req.body.isActive === 'true'
    };
    
    const banner = new Banner(bannerData);
    await banner.save();
    
    res.status(201).json({ 
      success: true, 
      message: 'Banner created successfully',
      banner 
    });
  } catch (error) {
    console.error('Create banner error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

// Update banner
export const updateBanner = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const file = req.file as any;
    
    const banner = await Banner.findById(id);
    if (!banner) {
      return res.status(404).json({ 
        success: false, 
        message: 'Banner not found' 
      });
    }
    
    const updateData: any = { ...req.body };
    
    if (file) {
      // Delete old image from Cloudinary
      try {
        const publicId = getPublicIdFromUrl(banner.image);
        await deleteFromCloudinary(publicId);
      } catch (error) {
        console.error('Error deleting old banner image:', error);
      }
      
      // Add new image
      updateData.image = file.path; // Cloudinary URL
    }
    
    if (req.body.position) updateData.position = Number(req.body.position);
    if (req.body.isActive !== undefined) updateData.isActive = req.body.isActive === 'true';
    
    const updatedBanner = await Banner.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    );
    
    res.json({ 
      success: true, 
      message: 'Banner updated successfully',
      banner: updatedBanner 
    });
  } catch (error) {
    console.error('Update banner error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

// Delete banner
export const deleteBanner = async (req: Request, res: Response) => {
  try {
    const banner = await Banner.findById(req.params.id);
    if (!banner) {
      return res.status(404).json({ 
        success: false, 
        message: 'Banner not found' 
      });
    }
    
    // Delete image from Cloudinary
    try {
      const publicId = getPublicIdFromUrl(banner.image);
      await deleteFromCloudinary(publicId);
    } catch (error) {
      console.error('Error deleting banner image:', error);
    }
    
    await Banner.findByIdAndDelete(req.params.id);
    
    res.json({ 
      success: true, 
      message: 'Banner deleted successfully' 
    });
  } catch (error) {
    console.error('Delete banner error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

// Get settings
export const getSettings = async (req: Request, res: Response) => {
  try {
    let settings = await Settings.findOne();
    
    if (!settings) {
      settings = new Settings();
      await settings.save();
    }
    
    res.json({ success: true, settings });
  } catch (error) {
    console.error('Get settings error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// Update settings
export const updateSettings = async (req: Request, res: Response) => {
  try {
    let settings = await Settings.findOne();
    
    if (!settings) {
      settings = new Settings(req.body);
    } else {
      Object.assign(settings, req.body);
    }
    
    await settings.save();
    res.json({ success: true, settings });
  } catch (error) {
    console.error('Update settings error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};