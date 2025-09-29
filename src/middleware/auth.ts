import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

const { TOKEN_SECRET } = process.env;

export const verifyAuthToken = (req: Request, res: Response, next: NextFunction) => {
  try {
    const authorizationHeader = req.headers.authorization;
    if (!authorizationHeader) {
      return res.status(401).json({ error: 'Access denied, token missing' });
    }

    const token = authorizationHeader.split(' ')[1];
    const decoded = jwt.verify(token, TOKEN_SECRET as string);
    
    // Add user info to request
    (req as any).user = decoded;
    
    next();
  } catch (error) {
    res.status(401).json({ error: 'Invalid token' });
  }
};