// src/models/Product.ts
import mongoose, { Document, Schema } from 'mongoose';

export interface IProduct extends Document {
  name: string;
  description: string;
  price: number;
  category: 'Men' | 'Women';
  subCategory: string;
  sizes: string[];
  colors: Array<{
    name: string;
    image: string;
  }>;
  images: string[];
  videoUrl?: string; // New field for YouTube URL
  isNew: boolean;
  inStock: boolean;
  stockQuantity: number;
  createdAt: Date;
  updatedAt: Date;
}

const ProductSchema: Schema = new Schema({
  name: { 
    type: String, 
    required: true,
    trim: true 
  },
  description: { 
    type: String, 
    required: true 
  },
  price: { 
    type: Number, 
    required: true,
    min: 0 
  },
  category: { 
    type: String, 
    required: true,
    enum: ['Men', 'Women'] 
  },
  subCategory: { 
    type: String, 
    required: true,
    trim: true 
  },
  sizes: [{ 
    type: String, 
    enum: ['S', 'M', 'L', 'XL', 'XXL'],
    default: ['S', 'M', 'L', 'XL']
  }],
  colors: [{
    name: { type: String, required: true },
    image: { type: String, required: true }
  }],
  images: [{ 
    type: String, 
    required: true 
  }],
  videoUrl: { 
    type: String,
    required: false,
    trim: true
  },
  isNew: { 
    type: Boolean, 
    default: false 
  },
  inStock: { 
    type: Boolean, 
    default: true 
  },
  stockQuantity: { 
    type: Number, 
    default: 100,
    min: 0 
  },
  createdAt: { 
    type: Date, 
    default: Date.now 
  },
  updatedAt: { 
    type: Date, 
    default: Date.now 
  }
});

ProductSchema.pre('save', function(this: IProduct, next) {
  this.updatedAt = new Date();
  next();
});

export default mongoose.model<IProduct>('Product', ProductSchema);