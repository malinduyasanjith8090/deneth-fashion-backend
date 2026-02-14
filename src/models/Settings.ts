import mongoose, { Document, Schema } from 'mongoose';

export interface ISettings extends Document {
  storeName: string;
  storeEmail: string;
  storePhone: string;
  storeAddress: string;
  socialLinks: {
    facebook?: string;
    instagram?: string;
    tiktok?: string;
    whatsapp: string;
  };
  shippingRates: {
    colombo: number;
    other: number;
  };
  featuredCategories: Array<{
    name: string;
    image: string;
    link: string;
  }>;
  marqueeText: string;
  createdAt: Date;
  updatedAt: Date;
}

const SettingsSchema: Schema = new Schema({
  storeName: { 
    type: String, 
    default: 'Deneth Fashion' 
  },
  storeEmail: { 
    type: String, 
    default: 'denethfashion@gmail.com' 
  },
  storePhone: { 
    type: String, 
    default: '074 071 6403' 
  },
  storeAddress: { 
    type: String, 
    default: 'Sri Lanka' 
  },
  socialLinks: {
    facebook: { 
      type: String, 
      default: 'https://facebook.com' 
    },
    instagram: { 
      type: String, 
      default: 'https://instagram.com' 
    },
    tiktok: { 
      type: String, 
      default: 'https://tiktok.com' 
    },
    whatsapp: { 
      type: String, 
      default: 'https://wa.me/254740716403' 
    }
  },
  shippingRates: {
    colombo: { 
      type: Number, 
      default: 250 
    },
    other: { 
      type: Number, 
      default: 500 
    }
  },
  featuredCategories: [{
    name: { 
      type: String, 
      required: true 
    },
    image: { 
      type: String, 
      required: true 
    },
    link: { 
      type: String, 
      required: true 
    }
  }],
  marqueeText: { 
    type: String, 
    default: 'COLOMBO 1-15 DELIVERY Rs. 250 • ISLANDWIDE DELIVERY AVAILABLE • PREMIUM QUALITY LINEN GUARANTEED • CASH ON DELIVERY ACCEPTED • NEW ARRIVALS EVERY WEEK' 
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

SettingsSchema.pre('save', function(this: ISettings, next: (err?: any) => void) {
  this.updatedAt = new Date();
  next();
});

export default mongoose.model<ISettings>('Settings', SettingsSchema);