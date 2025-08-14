# Customer Feedback Dashboard

A minimal retail customer feedback management portal with Angular frontend and Node.js backend.

## Features

- JWT-based authentication
- CRUD operations for feedback
- Filterable feedback table
- Form validation (email, phone)
- Error handling and logging
- Unit tests

## Setup

### Backend (Node.js + PostgreSQL)
```bash
cd backend
npm install
# Setup PostgreSQL database using schema.sql
npm start
npm test
```

### Frontend (Angular)
```bash
cd frontend
npm install
ng serve
ng test
```

## Default Login
- Email: admin@example.com
- Password: password

## API Endpoints

- POST /api/auth/login - Login
- GET /api/feedback - Get feedback (with filters)
- POST /api/feedback - Create feedback
- PUT /api/feedback/:id - Update feedback
- DELETE /api/feedback/:id - Delete feedback

## Database Schema

- users: id, email, password, name, created_at
- feedback: id, title, description, category, status, customer_email, customer_phone, created_at, updated_at