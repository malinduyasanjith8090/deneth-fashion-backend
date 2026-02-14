import { v2 as cloudinary } from 'cloudinary';
import { CloudinaryStorage } from 'multer-storage-cloudinary';
import multer from 'multer';
import dotenv from 'dotenv';

dotenv.config();

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME || 'your-cloud-name',
  api_key: process.env.CLOUDINARY_API_KEY || 'your-api-key',
  api_secret: process.env.CLOUDINARY_API_SECRET || 'your-api-secret'
});

// Create Cloudinary storage engine for Multer
const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: async (req: any, file: any) => {
    // Determine folder based on file fieldname
    let folder = 'deneth-fashion';
    if (file.fieldname === 'colorImages') {
      folder = 'deneth-fashion/colors';
    } else if (file.fieldname === 'images') {
      folder = 'deneth-fashion/products';
    }
    
    return {
      folder: folder,
      allowed_formats: ['jpg', 'jpeg', 'png', 'gif', 'webp'],
      transformation: [{ width: 1000, height: 1000, crop: 'limit' }]
    };
  }
});

// Custom file filter
const fileFilter = (req: any, file: any, cb: any) => {
  const allowedTypes = /jpeg|jpg|png|gif|webp/;
  const mimetype = allowedTypes.test(file.mimetype);
  const extname = allowedTypes.test(file.originalname.toLowerCase());
  
  if (mimetype && extname) {
    return cb(null, true);
  }
  cb(new Error('Only image files are allowed!'));
};

// Create multer upload instance
const upload = multer({ 
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  },
  fileFilter: fileFilter
});

// For CREATE product - handles both 'images' and 'colorImages' fields
export const uploadProductImages = upload.fields([
  { name: 'images', maxCount: 10 },
  { name: 'colorImages', maxCount: 10 }
]);

// For UPDATE product - handles both 'newImages' and 'colorImages' fields
export const uploadProductUpdateImages = upload.fields([
  { name: 'newImages', maxCount: 10 },
  { name: 'colorImages', maxCount: 10 }
]);

// Upload single image for banners
export const uploadSingle = upload.single('image');

// Delete image from Cloudinary
export const deleteFromCloudinary = async (publicId: string): Promise<void> => {
  try {
    await cloudinary.uploader.destroy(publicId);
  } catch (error) {
    console.error('Cloudinary delete error:', error);
    throw error;
  }
};

// Extract public ID from Cloudinary URL
export const getPublicIdFromUrl = (url: string): string => {
  const matches = url.match(/\/v\d+\/(.+?)\./);
  return matches ? matches[1] : url;
};

export default cloudinary;