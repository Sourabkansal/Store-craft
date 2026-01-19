# StoreCraft Backend API

A Node.js/Express backend for the StoreCraft e-commerce platform.

## Tech Stack

- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM
- **JWT** - Authentication

## Getting Started

### Prerequisites

- Node.js v18 or higher
- MongoDB (local or Atlas)

### Installation

1. Navigate to the backend folder:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file with the following variables:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/storecraft
JWT_SECRET=your_secret_key_here
JWT_EXPIRE=30d
CLIENT_URL=http://localhost:5173
```

4. Start the server:
```bash
# Development
npm run dev

# Production
npm start
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/update` - Update profile

### Stores
- `POST /api/stores` - Create store (auth)
- `GET /api/stores/my-store` - Get user's store (auth)
- `GET /api/stores/:slug` - Get store by slug (public)
- `PUT /api/stores/:id` - Update store (auth)
- `DELETE /api/stores/:id` - Delete store (auth)

### Products
- `POST /api/products` - Create product (auth)
- `GET /api/products` - Get user's products (auth)
- `GET /api/products/store/:slug` - Get store products (public)
- `GET /api/products/:id` - Get single product (public)
- `PUT /api/products/:id` - Update product (auth)
- `DELETE /api/products/:id` - Delete product (auth)

### Orders
- `POST /api/orders` - Create order (public)
- `GET /api/orders` - Get store orders (auth)
- `GET /api/orders/:id` - Get order details (auth)
- `PUT /api/orders/:id/status` - Update order status (auth)
- `GET /api/orders/track/:orderNumber` - Track order (public)

### Analytics
- `GET /api/analytics/dashboard` - Get dashboard stats (auth)
- `GET /api/analytics/sales` - Get sales data (auth)

### Users
- `PUT /api/users/subscription` - Update subscription (auth)
- `GET /api/users` - Get all users (admin)
- `GET /api/users/:id` - Get user by ID (admin)

## Project Structure

```
backend/
├── config/
│   ├── db.js          # Database connection
│   └── constants.js   # App constants
├── controllers/
│   ├── auth.controller.js
│   ├── store.controller.js
│   ├── product.controller.js
│   ├── order.controller.js
│   ├── analytics.controller.js
│   └── user.controller.js
├── middleware/
│   ├── auth.js        # JWT authentication
│   ├── errorHandler.js
│   └── validate.js    # Request validation
├── models/
│   ├── User.js
│   ├── Store.js
│   ├── Product.js
│   └── Order.js
├── routes/
│   ├── auth.routes.js
│   ├── store.routes.js
│   ├── product.routes.js
│   ├── order.routes.js
│   ├── analytics.routes.js
│   └── user.routes.js
├── server.js          # Entry point
├── package.json
└── .gitignore
```

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| PORT | Server port | 5000 |
| NODE_ENV | Environment | development |
| MONGODB_URI | MongoDB connection string | mongodb://localhost:27017/storecraft |
| JWT_SECRET | JWT signing secret | - |
| JWT_EXPIRE | JWT expiration | 30d |
| CLIENT_URL | Frontend URL for CORS | http://localhost:5173 |
