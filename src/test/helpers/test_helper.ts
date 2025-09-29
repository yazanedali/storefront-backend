import { Pool } from 'pg';
import { exec } from 'child_process';
import dotenv from 'dotenv';
dotenv.config();


const testConfig = {
  host: 'localhost',
  port: 5432,
  database: 'full_stack_test',
  user: 'full_stack_user',
  password: 'password123',
};


const pool = new Pool(testConfig);

// Reset database before tests
beforeAll(async () => {
  try {
    console.log('Running test migrations...');
    // Run migrations on test database
    await new Promise((resolve, reject) => {
      exec('npm run migrate:test', (error, stdout, stderr) => {
        if (error) {
          console.error('Migration error:', error);
          reject(error);
          return;
        }
        console.log('Migrations completed');
        resolve(stdout);
      });
    });
  } catch (error) {
    console.error('BeforeAll error:', error);
    throw error;
  }
});

// Clean up after tests
afterAll(async () => {
  await pool.end();
});

export { pool };