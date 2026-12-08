# Personalized E-Commerce Platform

A full-stack e-commerce application for automotive parts, developed as a university project using React, Node.js, Express, and MongoDB.

The application includes product browsing, customer accounts, shopping cart functionality, Stripe payment integration, reviews, and personalized product recommendations.

## Features

- Browse and search automotive products
- User registration and authentication
- Shopping cart and checkout
- Stripe payment integration (test environment)
- Order history
- Product ratings and reviews
- Personalized product recommendations based on purchase history
- Similar product suggestions based on brand and category

## Technologies

**Frontend:** React, Vite, JavaScript, CSS, Axios

**Backend:** Node.js, Express.js, JWT, bcrypt

**Database:** MongoDB, Mongoose

**Payments:** Stripe

## Recommendation System

The application includes a rule-based recommendation system.

It analyzes categories and brands from a user's previous purchases to recommend other products. When no purchase history exists, the system falls back to recent products.

Similar-product suggestions use shared brands and categories.

This implementation does not use a trained machine learning model.

## Screenshots

### Product Catalog
![Product Catalog](docs/screenshots/home.webp)

### Product Details and Reviews
![Product Details](docs/screenshots/product.webp)

### Shopping Cart
![Shopping Cart](docs/screenshots/cart.webp)

### Stripe Test Checkout
![Stripe Test Checkout](docs/screenshots/checkout.PNG)

### Order History
![Order History](docs/screenshots/orders.PNG)

### Similar Product Recommendations
![Recommendations](docs/screenshots/recommendations.webp)

Payments are demonstrated using Stripe test mode. Product recommendations are rule-based rather than powered by a trained machine learning model.

## Project Structure

- `backend/src/models/` — MongoDB data models
- `backend/src/routes/` — Authentication, products, orders, reviews and recommendations
- `backend/src/middleware/` — Authentication middleware
- `frontend/src/pages/` — React application pages
- `frontend/src/context/` — Shopping cart state
- `frontend/public/img/` — Product images

## Getting Started

Requirements: Node.js, npm and MongoDB.

1. Clone the repository.
2. Copy `backend/.env.example` to `backend/.env`.
3. Copy `frontend/.env.example` to `frontend/.env`.
4. Configure MongoDB and Stripe test credentials.
5. Install dependencies and start the backend:

```bash
cd backend
npm install
npm run dev
```

6. In another terminal, start the frontend:

```bash
cd frontend
npm install
npm run dev
```

7. Open `http://localhost:5173`.

The example backend configuration uses port 5000.

## Security and Limitations

This is an educational application and is not production-ready.

- Real environment files and database exports are excluded from Git.
- Stripe integration requires separate test credentials.
- Authentication, authorization and payment handling require additional security review before public deployment.
- No comprehensive automated test results are provided.
- The complete application has not been revalidated after preparing this public repository.

## About

This project was developed as part of university coursework focused on building a personalized e-commerce experience using modern web technologies.