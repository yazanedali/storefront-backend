import { Request, Response } from 'express';
import { UserStore, User, SafeUser } from '../models/user';
import jwt from 'jsonwebtoken';

const store = new UserStore();
const { TOKEN_SECRET } = process.env;

// Get all users
export const index = async (_req: Request, res: Response): Promise<Response> => {
  try {
    const users: SafeUser[] = await store.index();
    return res.json(users);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unexpected error';
    return res.status(400).json({ error: message });
  }
};

// Get single user by ID
export const show = async (req: Request, res: Response): Promise<Response> => {
  try {
    const id: number = parseInt(req.params.id, 10);

    if (isNaN(id)) {
      return res.status(400).json({ error: 'User ID must be a number' });
    }

    const user: SafeUser | null = await store.show(id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    return res.json(user);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unexpected error';
    return res.status(400).json({ error: message });
  }
};

// Create new user + return JWT
export const create = async (req: Request, res: Response): Promise<Response> => {
  try {
    const user: User = {
      firstName: req.body.firstName,
      lastName: req.body.lastName,
      password: req.body.password,
    };

    if (!user.firstName || !user.lastName || !user.password) {
      return res.status(400).json({ error: 'First name, last name and password are required' });
    }

    const newUser: SafeUser = await store.create(user);

    if (!TOKEN_SECRET) {
      return res.status(500).json({ error: 'Missing TOKEN_SECRET in environment' });
    }

    const token: string = jwt.sign({ user: newUser }, TOKEN_SECRET);

    return res.json({
      user: newUser,
      token,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unexpected error';
    return res.status(400).json({ error: message });
  }
};

// Authenticate user (login)
export const authenticate = async (req: Request, res: Response): Promise<Response> => {
  try {
    const { firstName, password } = req.body;

    if (!firstName || !password) {
      return res.status(400).json({ error: 'First name and password are required' });
    }

    const user: SafeUser | null = await store.authenticate(firstName, password);

    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    if (!TOKEN_SECRET) {
      return res.status(500).json({ error: 'Missing TOKEN_SECRET in environment' });
    }

    const token: string = jwt.sign({ user }, TOKEN_SECRET);

    return res.json({
      user,
      token,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unexpected error';
    return res.status(400).json({ error: message });
  }
};
