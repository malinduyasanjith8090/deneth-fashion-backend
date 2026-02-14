import mongoose from 'mongoose';

// Prevent model recompilation
let models: { [key: string]: any } = {};

export const getProductModel = () => {
  if (!models.Product) {
    const productSchema = new mongoose.Schema({
      name: { type: String, required: true },
      description: { type: String, required: true },
      price: { type: Number, required: true },
      category: { type: String, required: true, enum: ['Men', 'Women'] },
      subCategory: { type: String, required: true },
      sizes: [{ type: String, enum: ['S', 'M', 'L', 'XL'] }],
      colors: [{ type: String, required: true }],
      images: [{ type: String, required: true }],
      isNew: { type: Boolean, default: false },
      inStock: { type: Boolean, default: true },
      stockQuantity: { type: Number, default: 100 },
      createdAt: { type: Date, default: Date.now },
      updatedAt: { type: Date, default: Date.now }
    });

    productSchema.pre('save', function(next) {
      (this as any).updatedAt = new Date();
      next();
    });

    models.Product = mongoose.models.Product || mongoose.model('Product', productSchema);
  }
  return models.Product;
};

export const getBannerModel = () => {
  if (!models.Banner) {
    const bannerSchema = new mongoose.Schema({
      title: { type: String, required: true },
      subtitle: { type: String, required: true },
      description: { type: String, required: true },
      image: { type: String, required: true },
      buttonText: { type: String },
      buttonLink: { type: String },
      isActive: { type: Boolean, default: true },
      position: { type: Number, default: 0 },
      createdAt: { type: Date, default: Date.now },
      updatedAt: { type: Date, default: Date.now }
    });

    bannerSchema.pre('save', function(next) {
      (this as any).updatedAt = new Date();
      next();
    });

    models.Banner = mongoose.models.Banner || mongoose.model('Banner', bannerSchema);
  }
  return models.Banner;
};

export const getOrderModel = () => {
  if (!models.Order) {
    const orderSchema = new mongoose.Schema({
      orderId: { type: String, required: true, unique: true },
      customerName: { type: String, required: true },
      customerPhone: { type: String, required: true },
      customerEmail: { type: String },
      customerAddress: { type: String, required: true },
      customerCity: { type: String, required: true },
      items: [{
        productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
        name: { type: String, required: true },
        size: { type: String, required: true },
        color: { type: String, required: true },
        quantity: { type: Number, required: true, min: 1 },
        price: { type: Number, required: true }
      }],
      subtotal: { type: Number, required: true },
      shippingFee: { type: Number, required: true },
      total: { type: Number, required: true },
      paymentMethod: { type: String, required: true, enum: ['Cash on Delivery', 'Bank Transfer'] },
      status: { type: String, default: 'Pending', enum: ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'] },
      notes: { type: String },
      createdAt: { type: Date, default: Date.now },
      updatedAt: { type: Date, default: Date.now }
    });

    orderSchema.pre('save', function(next) {
      (this as any).updatedAt = new Date();
      next();
    });

    models.Order = mongoose.models.Order || mongoose.model('Order', orderSchema);
  }
  return models.Order;
};

export const getSettingsModel = () => {
  if (!models.Settings) {
    const settingsSchema = new mongoose.Schema({
      storeName: { type: String, default: 'Deneth Fashion' },
      storeEmail: { type: String, default: 'denethfashion@gmail.com' },
      storePhone: { type: String, default: '074 071 6403' },
      storeAddress: { type: String, default: 'Sri Lanka' },
      socialLinks: {
        facebook: { type: String, default: 'https://facebook.com' },
        instagram: { type: String, default: 'https://instagram.com' },
        tiktok: { type: String, default: 'https://tiktok.com' },
        whatsapp: { type: String, default: 'https://wa.me/254740716403' }
      },
      shippingRates: {
        colombo: { type: Number, default: 250 },
        other: { type: Number, default: 500 }
      },
      featuredCategories: [{
        name: { type: String, required: true },
        image: { type: String, required: true },
        link: { type: String, required: true }
      }],
      marqueeText: { type: String, default: 'COLOMBO 1-15 DELIVERY Rs. 250 • ISLANDWIDE DELIVERY AVAILABLE • PREMIUM QUALITY LINEN GUARANTEED • CASH ON DELIVERY ACCEPTED • NEW ARRIVALS EVERY WEEK' },
      createdAt: { type: Date, default: Date.now },
      updatedAt: { type: Date, default: Date.now }
    });

    settingsSchema.pre('save', function(next) {
      (this as any).updatedAt = new Date();
      next();
    });

    models.Settings = mongoose.models.Settings || mongoose.model('Settings', settingsSchema);
  }
  return models.Settings;
};

export default {
  getProductModel,
  getBannerModel,
  getOrderModel,
  getSettingsModel
};