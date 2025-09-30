import { User } from '../../models/user';

declare global {
  namespace Express {
    interface Request {
      user?: {
        id: number;
        firstName: string;
        lastName: string;
      };
    }
  }
}