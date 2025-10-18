# My Cloud - Bulut Depolama Uygulaması

Full-stack bulut depolama uygulaması. Backend: Node.js + Express + TypeScript + MongoDB, Frontend: React + Vite + TypeScript

## Özellikler

### Backend

- ✅ Node.js with Express
- ✅ TypeScript configuration
- ✅ MongoDB connection with Mongoose
- ✅ JWT Authentication
- ✅ AWS S3 image storage
- ✅ User model with password hashing
- ✅ Protected routes
- ✅ Input validation
- ✅ Error handling
- ✅ CORS enabled

### Frontend

- ✅ React 18 + TypeScript
- ✅ React Router for navigation
- ✅ JWT authentication
- ✅ Login/Register pages
- ✅ Dashboard with image gallery
- ✅ Profile management
- ✅ Modern UI with responsive design

## Project Structure

```
my-cloud/
├── src/                  # Backend (Node.js + Express + TypeScript)
│   ├── config/
│   │   └── s3.ts        # AWS S3 configuration
│   ├── models/
│   │   └── User.ts      # User model with Mongoose
│   ├── middleware/
│   │   └── auth.ts      # JWT authentication middleware
│   ├── controllers/
│   │   ├── authController.ts
│   │   └── imageController.ts
│   ├── routes/
│   │   ├── auth.ts      # Authentication routes
│   │   ├── images.ts    # Image upload/management routes
│   │   └── protected.ts # Protected routes
│   └── server.ts        # Main server file
├── client/               # Frontend (React + Vite + TypeScript)
│   ├── src/
│   │   ├── pages/       # Login, Register, Dashboard, Profile
│   │   ├── context/     # Auth context
│   │   ├── services/    # API services
│   │   ├── App.tsx
│   │   └── main.tsx
│   └── index.html
└── README.md
```

## Installation

### Backend

1. Install dependencies:

```bash
npm install
```

2. Start development server:

```bash
npm run dev
```

Backend runs on http://localhost:3000

### Frontend

1. Navigate to client folder:

```bash
cd client
```

2. Install dependencies:

```bash
npm install
```

3. Start development server:

```bash
npm run dev
```

Frontend runs on http://localhost:5173

## Production Build

### Backend

```bash
npm run build
npm start
```

### Frontend

```bash
cd client
npm run build
```

## API Endpoints

### Authentication Routes (`/api/auth`)

- `POST /register` - Register a new user
- `POST /login` - Login user
- `GET /profile` - Get current user profile (requires token)

### Protected Routes (`/api/protected`)

- `GET /dashboard` - Access dashboard (requires token)
- `GET /user-info` - Get user information (requires token)
- `PUT /profile` - Update user profile (requires token)

### Image Routes (`/api/images`)

- `POST /upload` - Upload image (requires token)
- `POST /profile` - Upload profile image (requires token)
- `GET /my-images` - Get user's images (requires token)
- `GET /:imageKey/url` - Get image URL (requires token)
- `DELETE /:imageKey` - Delete image (requires token)

### Other Routes

- `GET /health` - Health check

## Usage Examples

### Register a new user

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123",
    "firstName": "John",
    "lastName": "Doe"
  }'
```

### Login

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123"
  }'
```

### Access protected route

```bash
curl -X GET http://localhost:3000/api/protected/dashboard \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

## Environment Variables

The application is configured to work with the provided MongoDB URI. For production, consider using environment variables:

- `PORT` - Server port (default: 3000)
- `NODE_ENV` - Environment (development/production)

## Security Notes

- JWT secret is hardcoded for demo purposes. In production, use environment variables.
- Passwords are hashed using bcrypt with salt rounds of 12.
- Input validation is implemented using express-validator.
- CORS is enabled for all origins (configure appropriately for production).

## MongoDB

The application connects to MongoDB Atlas with the provided connection string. Make sure your MongoDB cluster is accessible and the credentials are correct.

## Development

- Uses `ts-node-dev` for hot reloading during development
- TypeScript strict mode enabled
- Source maps enabled for debugging
- Comprehensive error handling and logging
