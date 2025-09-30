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

type UserRow = {
  id: number;
  firstname: string;
  lastname: string;
  password?: string
};

export class UserStore {
  // Index - get all users (token required)
  async index(): Promise<SafeUser[]> {
    try {
      const conn = await client.connect();
      const sql = 'SELECT id, firstName as firstname, lastName as lastname FROM users';
      const result = await conn.query<UserRow>(sql);
      conn.release();
      
      return result.rows.map(row => ({
        id: row.id,
        firstName: row.firstname,
        lastName: row.lastname
      }));
    } catch (err) {
      throw new Error(`Cannot get users: ${(err as Error).message}`);
    }
  }

  async show(id: number): Promise<SafeUser> {
    try {
      const conn = await client.connect();
      const sql = 'SELECT id, firstName as firstname, lastName as lastname FROM users WHERE id=($1)';
      const result = await conn.query<UserRow>(sql, [id]);
      conn.release();
      
      if (result.rows.length === 0) {
        throw new Error(`User with id ${id} not found`);
      }

      const user = result.rows[0];
      return {
        id: user.id,
        firstName: user.firstname,
        lastName: user.lastname
      };
    } catch (err) {
      throw new Error(`Cannot find user ${id}: ${(err as Error).message}`);
    }
  }

  async create(u: User): Promise<SafeUser> {
    try {
      const conn = await client.connect();
      const sql = `
        INSERT INTO users (firstName, lastName, password) 
        VALUES($1, $2, $3) 
        RETURNING id, firstName as firstname, lastName as lastname
      `;
      
      const hash = bcrypt.hashSync(
        u.password + BCRYPT_PASSWORD, 
        parseInt(SALT_ROUNDS as string, 10)
      );

      const result = await conn.query<UserRow>(sql, [u.firstName, u.lastName, hash]);
      conn.release();
      
      const user = result.rows[0];
      return {
        id: user.id,
        firstName: user.firstname,
        lastName: user.lastname
      };
    } catch (err) {
      throw new Error(`Cannot create user: ${(err as Error).message}`);
    }
  }

  async authenticate(firstName: string, password: string): Promise<SafeUser | null> {
    try {
      const conn = await client.connect();
      const sql = 'SELECT id, firstName as firstname, lastName as lastname, password FROM users WHERE firstName=($1)';
      const result = await conn.query<UserRow>(sql, [firstName]);
      conn.release();

      if (result.rows.length > 0) {
        const user = result.rows[0];
        if (user.password && bcrypt.compareSync(password + BCRYPT_PASSWORD, user.password)) {
          return {
            id: user.id,
            firstName: user.firstname,
            lastName: user.lastname
          };
        }
      }
      return null;
    } catch (err) {
      throw new Error(`Cannot authenticate user: ${(err as Error).message}`);
    }
  }
}
