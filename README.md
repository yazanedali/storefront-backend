# Storefront Backend Project

## Getting Started

This repository contains a Node.js and Express API for an online storefront. Follow the instructions below to set up and run the project.

## Required Technologies
- Postgres for the database
- Node/Express for the application logic
- TypeScript for type safety
- dotenv for managing environment variables
- db-migrate for database migrations
- jsonwebtoken for JWT authentication
- jasmine for testing
- bcrypt for password hashing

## API Endpoints

### Products
- `GET /api/products` - Get all products
- `GET /api/products/:id` - Get specific product
- `POST /api/products` - Create new product **[Token Required]**
- `GET /api/products/category/:category` - Get products by category
- `GET /api/products/top/popular` - Get top 5 popular products

### Users
- `GET /api/users` - Get all users **[Token Required]**
- `GET /api/users/:id` - Get specific user **[Token Required]**
- `POST /api/users` - Create new user
- `POST /api/users/authenticate` - Authenticate user (login)

### Orders
- `GET /api/orders/current/:user_id` - Get current order by user **[Token Required]**
- `GET /api/orders/completed/:user_id` - Get completed orders by user **[Token Required]**
- `POST /api/orders` - Create new order **[Token Required]**
- `POST /api/orders/:order_id/products` - Add product to order **[Token Required]**

## Database Schema

### Users Table
- id (SERIAL PRIMARY KEY)
- firstName (VARCHAR(50) NOT NULL)
- lastName (VARCHAR(50) NOT NULL)
- password (VARCHAR(255) NOT NULL)
- created_at (TIMESTAMP DEFAULT CURRENT_TIMESTAMP)

### Products Table
- id (SERIAL PRIMARY KEY)
- name (VARCHAR(100) NOT NULL)
- price (DECIMAL(10,2) NOT NULL)
- category (VARCHAR(50))
- created_at (TIMESTAMP DEFAULT CURRENT_TIMESTAMP)

### Orders Table
- id (SERIAL PRIMARY KEY)
- user_id (INTEGER REFERENCES users(id) ON DELETE CASCADE)
- status (VARCHAR(20) DEFAULT 'active' CHECK (active or complete))
- created_at (TIMESTAMP DEFAULT CURRENT_TIMESTAMP)

### Order_Products Table
- order_id (INTEGER REFERENCES orders(id) ON DELETE CASCADE)
- product_id (INTEGER REFERENCES products(id) ON DELETE CASCADE)
- quantity (INTEGER NOT NULL CHECK (quantity > 0))
- PRIMARY KEY (order_id, product_id)

## Setup Instructions

### 1. Install Dependencies
1. npm install

2. Environment Setup
Create a .env file with the following variables:

env
POSTGRES_HOST=localhost
POSTGRES_DB=full_stack_dev
POSTGRES_TEST_DB=full_stack_test
POSTGRES_USER=full_stack_user
POSTGRES_PASSWORD=password123
POSTGRES_PORT=5432
ENV=dev

TOKEN_SECRET=your-jwt-secret-token-here
BCRYPT_PASSWORD=your-bcrypt-pepper-here
SALT_ROUNDS=10

3. Database Setup with Docker
docker-compose up -d

docker exec -it storefront-backend-postgres-1 psql -U postgres -c "
CREATE DATABASE full_stack_dev;
CREATE DATABASE full_stack_test;
CREATE USER full_stack_user WITH PASSWORD 'password123';
GRANT ALL PRIVILEGES ON DATABASE full_stack_dev TO full_stack_user;
GRANT ALL PRIVILEGES ON DATABASE full_stack_test TO full_stack_user;
"
4. Run Migrations
npm run migrate
npm run migrate:test


5. Build and Start
npm run build
npm start


## Testing
### Run all tests
npm test

### Run test migrations
npm run migrate:test


API Usage Examples
Create User
bash
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{"firstName": "John", "lastName": "Doe", "password": "password123"}'
Login (Get Token)
bash
curl -X POST http://localhost:3000/api/users/authenticate \
  -H "Content-Type: application/json" \
  -d '{"firstName": "John", "password": "password123"}'
Get All Products (Public)
bash
curl http://localhost:3000/api/products
Create Product (Protected - Requires Token)
bash
curl -X POST http://localhost:3000/api/products \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{"name": "Laptop", "price": 999.99, "category": "Electronics"}'
Create Order (Protected - Requires Token)
bash
curl -X POST http://localhost:3000/api/orders \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{"user_id": 1, "status": "active"}'
Project Structure
text
src/
├── models/         # Database models (User, Product, Order)
├── handlers/       # Route handlers
├── routes/         # API routes
├── middleware/     # Authentication middleware
└── server.ts       # Main server file

spec/
├── models/         # Model tests
├── handlers/       # Handler tests
└── helpers/        # Test utilities

migrations/         # Database migration files
