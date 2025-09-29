import client from '../database';
import bcrypt from 'bcrypt';

const { BCRYPT_PASSWORD, SALT_ROUNDS } = process.env;

export type User = {
  id?: number;
  firstName: string;
  lastName: string;
  password: string;
};

export type SafeUser = Omit<User, 'password'>;

export class UserStore {
  // Index - get all users (token required)
async index(): Promise<SafeUser[]> {
  try {
    const conn = await client.connect();
    const sql = 'SELECT id, firstName, lastName FROM users';
    const result = await conn.query(sql);
    conn.release();
    
    // Convert database fields to camelCase
    return result.rows.map(row => ({
      id: row.id,
      firstName: row.firstname,  // ← firstname (lowercase) من Database
      lastName: row.lastname     // ← lastname (lowercase) من Database
    }));
  } catch (err) {
    throw new Error(`Cannot get users: ${err}`);
  }
}

async show(id: number): Promise<SafeUser> {
  try {
    const conn = await client.connect();
    const sql = 'SELECT id, firstName, lastName FROM users WHERE id=($1)';
    const result = await conn.query(sql, [id]);
    conn.release();
    
    const user = result.rows[0];
    return {
      id: user.id,
      firstName: user.firstname,  // ← Convert
      lastName: user.lastname     // ← Convert
    };
  } catch (err) {
    throw new Error(`Cannot find user ${id}: ${err}`);
  }
}

async create(u: User): Promise<SafeUser> {
  try {
    const conn = await client.connect();
    const sql = 'INSERT INTO users (firstName, lastName, password) VALUES($1, $2, $3) RETURNING id, firstName, lastName';
    
    const hash = bcrypt.hashSync(
      u.password + BCRYPT_PASSWORD, 
      parseInt(SALT_ROUNDS as string)
    );

    const result = await conn.query(sql, [u.firstName, u.lastName, hash]);
    conn.release();
    
    const user = result.rows[0];
    return {
      id: user.id,
      firstName: user.firstname,  // ← Convert
      lastName: user.lastname     // ← Convert
    };
  } catch (err) {
    throw new Error(`Cannot create user: ${err}`);
  }
}

async authenticate(firstName: string, password: string): Promise<SafeUser | null> {
  try {
    const conn = await client.connect();
    const sql = 'SELECT * FROM users WHERE firstName=($1)';
    const result = await conn.query(sql, [firstName]);
    conn.release();

    if (result.rows.length > 0) {
      const user = result.rows[0];
      if (bcrypt.compareSync(password + BCRYPT_PASSWORD, user.password)) {
        return {
          id: user.id,
          firstName: user.firstname,  // ← Convert
          lastName: user.lastname     // ← Convert
        };
      }
    }
    return null;
  } catch (err) {
    throw new Error(`Cannot authenticate user: ${err}`);
  }
}
}