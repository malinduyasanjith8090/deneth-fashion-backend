import mongoose, { Document, Schema } from 'mongoose';

export interface IBanner extends Document {
  title: string;
  subtitle: string;
  description: string;
  image: string;
  buttonText?: string;
  buttonLink?: string;
  isActive: boolean;
  position: number;
  createdAt: Date;
  updatedAt: Date;
}

const BannerSchema: Schema = new Schema({
  title: { 
    type: String, 
    required: true 
  },
  subtitle: { 
    type: String, 
    required: true 
  },
  description: { 
    type: String, 
    required: true 
  },
  image: { 
    type: String, 
    required: true 
  },
  buttonText: { 
    type: String 
  },
  buttonLink: { 
    type: String 
  },
  isActive: { 
    type: Boolean, 
    default: true 
  },
  position: { 
    type: Number, 
    default: 0 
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

BannerSchema.pre('save', function(this: IBanner, next: (err?: any) => void) {
  this.updatedAt = new Date();
  next();
});

export default mongoose.model<IBanner>('Banner', BannerSchema);