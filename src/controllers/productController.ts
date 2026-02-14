import { Request, Response } from 'express';
import Product from '../models/Product';
import { getPublicIdFromUrl, deleteFromCloudinary } from '../utils/cloudinary';

// Get all products
export const getAllProducts = async (req: Request, res: Response) => {
  try {
    const { category, inStock, page = 1, limit = 20, search } = req.query;
    const query: any = {};
    
    if (category) query.category = category;
    if (inStock !== undefined) query.inStock = inStock === 'true';
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }
    
    const skip = (Number(page) - 1) * Number(limit);
    
    const products = await Product.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));
    
    const total = await Product.countDocuments(query);
    
    res.json({
      success: true,
      products,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / Number(limit))
      }
    });
  } catch (error) {
    console.error('Get products error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// Get single product
export const getProductById = async (req: Request, res: Response) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    res.json({ success: true, product });
  } catch (error) {
    console.error('Get product error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// Create product
// Create product
export const createProduct = async (req: Request, res: Response) => {
  try {
    console.log('=== CREATE PRODUCT REQUEST ===');
    console.log('Request body:', req.body);
    console.log('Request files:', req.files);
    
    // Get files from multer fields
    const files = req.files as { [fieldname: string]: Express.Multer.File[] };
    
    const productImages = files['images'] || [];
    const colorImageFiles = files['colorImages'] || [];
    
    console.log('Product images:', productImages.length);
    console.log('Color images:', colorImageFiles.length);
    
    if (productImages.length === 0) {
      return res.status(400).json({ 
        success: false, 
        message: 'At least one product image is required' 
      });
    }
    
    // Get color indexes from request
    const colorIndexes = req.body.colorIndexes ? 
      (Array.isArray(req.body.colorIndexes) ? req.body.colorIndexes : [req.body.colorIndexes]) 
      : [];
    
    // Parse colors
    let colors: Array<{ name: string; image: string }> = [];
    if (req.body.colors) {
      try {
        const parsedColors = JSON.parse(req.body.colors);
        colors = parsedColors.map((color: any) => ({
          name: color.name,
          image: '' // Will be filled from uploaded images
        }));
      } catch (e) {
        console.error('Error parsing colors:', e);
        return res.status(400).json({
          success: false,
          message: 'Invalid colors format'
        });
      }
    }
    
    // Map color images to their respective colors
    colorImageFiles.forEach((file: Express.Multer.File, idx: number) => {
      const colorIndex = colorIndexes[idx] !== undefined ? parseInt(colorIndexes[idx]) : idx;
      if (colors[colorIndex]) {
        colors[colorIndex].image = file.path; // Cloudinary URL
        console.log(`Assigned color image to index ${colorIndex}:`, file.path);
      }
    });
    
    // Validate each color has an image
    const missingColorImages = colors.some(color => !color.image);
    if (missingColorImages) {
      return res.status(400).json({
        success: false,
        message: 'Each color must have an image'
      });
    }
    
    // Get main product images
    const imageUrls = productImages.map((file: Express.Multer.File) => file.path);
    
    // Parse sizes
    let sizes = ['S', 'M', 'L', 'XL'];
    if (req.body.sizes) {
      try {
        sizes = JSON.parse(req.body.sizes);
      } catch (e) {
        console.log('Error parsing sizes:', e);
      }
    }
    
    const productData = {
      name: req.body.name,
      description: req.body.description,
      category: req.body.category,
      subCategory: req.body.subCategory,
      price: Number(req.body.price),
      stockQuantity: Number(req.body.stockQuantity) || 100,
      sizes: sizes,
      colors: colors,
      images: imageUrls,
      isNew: req.body.isNew === 'true',
      inStock: Number(req.body.stockQuantity || 100) > 0
    };
    
    console.log('Creating product with data:', {
      ...productData,
      colors: colors
    });
    
    const product = new Product(productData);
    await product.save();
    
    console.log('Product created successfully:', product._id);
    
    res.status(201).json({ 
      success: true, 
      message: 'Product created successfully',
      product 
    });
  } catch (error) {
    console.error('Create product error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

// Update product
// Update product
export const updateProduct = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const files = req.files as { [fieldname: string]: Express.Multer.File[] };
    
    console.log('=== UPDATE PRODUCT REQUEST ===');
    console.log('Product ID:', id);
    console.log('Request body:', req.body);
    console.log('Request files:', files);

    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({ 
        success: false, 
        message: 'Product not found' 
      });
    }
    
    const updateData: any = { ...req.body };
    
    // Handle image updates
    let allImages = [...product.images];
    
    // Parse existing images from request (if sent)
    if (req.body.existingImages) {
      try {
        const existingImages = JSON.parse(req.body.existingImages);
        allImages = existingImages;
      } catch (e) {
        console.log('Error parsing existingImages:', e);
      }
    }
    
    // Add new product images
    const newProductImages = files['newImages'] || [];
    if (newProductImages.length > 0) {
      console.log(`Adding ${newProductImages.length} new product image(s)`);
      const newImageUrls = newProductImages.map((file: Express.Multer.File) => file.path);
      allImages = [...allImages, ...newImageUrls];
    }
    
    updateData.images = allImages;
    
    // Handle colors update
    let colors = [...(product.colors || [])];
    
    // Parse colors from request
    if (req.body.colors) {
      try {
        const parsedColors = JSON.parse(req.body.colors);
        colors = parsedColors.map((color: any) => ({
          name: color.name,
          image: color.image || '' // Keep existing image if not updated
        }));
      } catch (e) {
        console.log('Error parsing colors:', e);
      }
    }
    
    // Update color images
    const colorImageFiles = files['colorImages'] || [];
    const colorIndexes = req.body.colorIndexes ? 
      (Array.isArray(req.body.colorIndexes) ? req.body.colorIndexes : [req.body.colorIndexes]) 
      : [];
    
    colorImageFiles.forEach((file: Express.Multer.File, idx: number) => {
      const colorIndex = colorIndexes[idx] !== undefined ? parseInt(colorIndexes[idx]) : idx;
      if (colors[colorIndex]) {
        colors[colorIndex].image = file.path;
        console.log(`Updated color image for index ${colorIndex}:`, file.path);
      }
    });
    
    updateData.colors = colors;
    
    // Parse arrays if they exist
    if (req.body.sizes) {
      try {
        updateData.sizes = JSON.parse(req.body.sizes);
      } catch (e) {
        updateData.sizes = req.body.sizes;
      }
    }
    
    // Convert numeric fields
    if (req.body.price) updateData.price = Number(req.body.price);
    if (req.body.stockQuantity) {
      updateData.stockQuantity = Number(req.body.stockQuantity);
      updateData.inStock = Number(req.body.stockQuantity) > 0;
    }
    
    // Convert boolean fields
    if (req.body.inStock !== undefined) {
      updateData.inStock = req.body.inStock === 'true';
    }
    if (req.body.isNew !== undefined) {
      updateData.isNew = req.body.isNew === 'true';
    }
    
    console.log('Update data:', {
      name: updateData.name,
      price: updateData.price,
      images: updateData.images?.length || 0,
      colors: colors
    });
    
    const updatedProduct = await Product.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    );
    
    console.log('Product updated successfully:', updatedProduct?._id);
    
    res.json({ 
      success: true, 
      message: 'Product updated successfully',
      product: updatedProduct 
    });
  } catch (error) {
    console.error('Update product error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

// Delete product
export const deleteProduct = async (req: Request, res: Response) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ 
        success: false, 
        message: 'Product not found' 
      });
    }
    
    // Delete images from Cloudinary
    for (const image of product.images) {
      try {
        const publicId = getPublicIdFromUrl(image);
        await deleteFromCloudinary(publicId);
      } catch (error) {
        console.error('Error deleting image:', error);
      }
    }
    
    await Product.findByIdAndDelete(req.params.id);
    
    res.json({ 
      success: true, 
      message: 'Product deleted successfully' 
    });
  } catch (error) {
    console.error('Delete product error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

// Get categories
export const getCategories = async (req: Request, res: Response) => {
  try {
    const categories = await Product.distinct('category');
    const subCategories = await Product.distinct('subCategory');
    res.json({ success: true, categories, subCategories });
  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// Get featured products
export const getFeaturedProducts = async (req: Request, res: Response) => {
  try {
    const products = await Product.find({ isNew: true, inStock: true })
      .limit(10)
      .sort({ createdAt: -1 });
    
    res.json({ success: true, products });
  } catch (error) {
    console.error('Get featured products error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};