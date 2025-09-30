import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

const { TOKEN_SECRET } = process.env;

// Define the JWT payload type
interface JwtPayload {
  user: {
    id: number;
    firstName: string;
    lastName: string;
  };
}

export const verifyAuthToken = (req: Request, res: Response, next: NextFunction): void => {
  try {
    const authorizationHeader = req.headers.authorization;
    if (!authorizationHeader) {
      res.status(401).json({ error: 'Access denied, token missing' });
      return;
    }

    const token = authorizationHeader.split(' ')[1];
    const decoded = jwt.verify(token, TOKEN_SECRET as string) as JwtPayload;
    
    // Add user info to request - now TypeScript knows about req.user
    req.user = decoded.user;
    
    next();
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
    res.status(401).json({ error: 'Invalid token' });
  }
};