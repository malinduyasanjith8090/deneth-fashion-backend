import { Request, Response, NextFunction } from 'express';

// Admin authentication middleware
export const adminAuth = (req: Request, res: Response, next: NextFunction) => {
  // For development, you can bypass (optional)
  if (process.env.NODE_ENV === 'development' && process.env.BYPASS_AUTH === 'true') {
    return next();
  }
  
  // Check for x-admin-key header (this is what your frontend sends)
  const adminKey = req.headers['x-admin-key'] as string;
  const validKey = process.env.ADMIN_SECRET_KEY || 'supersecretadminkey123';
  
  // Log for debugging (remove in production)
  console.log('Admin Auth Check:', {
    receivedKey: adminKey,
    expectedKey: validKey,
    hasKey: !!adminKey,
    matches: adminKey === validKey
  });
  
  if (!adminKey) {
    return res.status(401).json({ 
      success: false, 
      message: 'No admin key provided. Please include x-admin-key header.' 
    });
  }
  
  if (adminKey !== validKey) {
    return res.status(401).json({ 
      success: false, 
      message: 'Invalid admin key' 
    });
  }
  
  // Key is valid, proceed
  next();
};