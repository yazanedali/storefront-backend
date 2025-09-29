import { Request, Response } from 'express';
import { UserStore, User, SafeUser } from '../models/user';
import jwt from 'jsonwebtoken';

const store = new UserStore();
const { TOKEN_SECRET } = process.env;

export const index = async (_req: Request, res: Response) => {
  try {
    const users: SafeUser[] = await store.index();
    res.json(users);
  } catch (err) {
    res.status(400).json({ error: err });
  }
};

export const show = async (req: Request, res: Response) => {
  try {
    const user: SafeUser = await store.show(parseInt(req.params.id));
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json(user);
  } catch (err) {
    res.status(400).json({ error: err });
  }
};

export const create = async (req: Request, res: Response) => {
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
    
    const token = jwt.sign(
      { user: newUser }, 
      TOKEN_SECRET as string
    );

    res.json({
      user: newUser,
      token: token
    });
  } catch (err) {
    res.status(400).json({ error: err });
  }
};

export const authenticate = async (req: Request, res: Response) => {
  try {
    const { firstName, password } = req.body;

    if (!firstName || !password) {
      return res.status(400).json({ error: 'First name and password are required' });
    }

    const user: SafeUser | null = await store.authenticate(firstName, password);
    
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { user: user }, 
      TOKEN_SECRET as string
    );

    res.json({
      user: user,
      token: token
    });
  } catch (err) {
    res.status(400).json({ error: err });
  }
};