# MERN Stack User Management Application

A full-stack MERN (MongoDB/MySQL, Express, React, Node.js) application with complete user authentication, role-based access control, email verification, and user management features.

## 📋 Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Configuration](#configuration)
- [Running the Application](#running-the-application)
- [API Endpoints](#api-endpoints)
- [Application Flow](#application-flow)
- [Features Overview](#features-overview)
- [Screenshots](#screenshots)
- [Troubleshooting](#troubleshooting)
- [Assignment Requirements](#assignment-requirements)

## ✨ Features

### Authentication & Authorization
- ✅ User registration with email verification
- ✅ Email/password login
- ✅ Google OAuth social login
- ✅ JWT authentication with refresh tokens
- ✅ Password reset via email
- ✅ Role-based access control (Admin/User)
- ✅ Protected routes

### User Management
- ✅ User profile management
- ✅ Profile image upload with preview
- ✅ View user profiles
- ✅ Admin user management dashboard
- ✅ Search users by name/email
- ✅ Pagination for user lists
- ✅ Delete users (Admin only)

### Form Validation
- ✅ React Hook Form for all forms
- ✅ Real-time validation feedback
- ✅ Backend validation with express-validator
- ✅ Error message display

### UI/UX
- ✅ Responsive design (Mobile, Tablet, Desktop)
- ✅ Modern Tailwind CSS styling
- ✅ Loading states
- ✅ Success/error messages
- ✅ Image preview functionality

## 🛠 Tech Stack

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js 5.2.1
- **Database**: MySQL with Sequelize ORM 6.37.7
- **Authentication**: JWT (jsonwebtoken 9.0.3)
- **OAuth**: Passport.js with Google Strategy
- **Caching**: Redis 5.10.0
- **File Upload**: Multer 2.0.2
- **Validation**: express-validator 7.3.1
- **Email**: Nodemailer 7.0.11
- **Password Hashing**: bcrypt 6.0.0

### Frontend
- **Framework**: React 19.2.0 with Vite 7.2.4
- **Routing**: React Router DOM 7.10.1
- **Styling**: Tailwind CSS 3.4.17
- **Forms**: React Hook Form 7.68.0
- **HTTP Client**: Axios 1.13.2
- **Language**: JavaScript (ES6+)

## 📁 Project Structure

```
MERN/
├── backend/
│   ├── config/
│   │   ├── db.js              # Sequelize database configuration
│   │   ├── passport.js        # Google OAuth strategy
│   │   └── redis.js           # Redis client configuration
│   ├── controllers/
│   │   ├── authController.js # Authentication logic
│   │   └── userController.js  # User management logic
│   ├── middlewares/
│   │   ├── auth.js            # JWT authentication middleware
│   │   ├── role.js            # Role-based access middleware
│   │   ├── upload.js          # Multer file upload configuration
│   │   └── validators.js      # Express-validator rules
│   ├── models/
│   │   └── User.js            # User Sequelize model
│   ├── routes/
│   │   ├── auth.js            # Authentication routes
│   │   └── users.js           # User management routes
│   ├── utils/
│   │   ├── mailer.js          # Email sending utility
│   │   └── tokens.js          # JWT token utilities
│   ├── uploads/               # Profile image storage
│   ├── server.js              # Express server entry point
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── AuthLayout.jsx      # Authentication page layout
│   │   │   ├── Navbar.jsx          # Navigation bar
│   │   │   └── ProtectedRoute.jsx # Route protection component
│   │   ├── pages/
│   │   │   ├── Register.jsx        # User registration
│   │   │   ├── Login.jsx           # User login
│   │   │   ├── VerifyEmail.jsx     # Email verification
│   │   │   ├── Profile.jsx         # User profile
│   │   │   ├── AdminUsers.jsx      # Admin user management
│   │   │   ├── ViewUserProfile.jsx # View any user profile
│   │   │   ├── RequestPasswordReset.jsx
│   │   │   ├── ResetPassword.jsx
│   │   │   └── GoogleCallback.jsx  # Google OAuth callback
│   │   ├── services/
│   │   │   └── api.js              # Axios API configuration
│   │   ├── utils/
│   │   │   └── auth.js             # Authentication utilities
│   │   ├── App.jsx                 # Main app component
│   │   └── main.jsx                # React entry point
│   └── package.json
│
└── README.md
```

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v16 or higher)
- **npm** or **yarn**
- **MySQL** (v8.0 or higher)
- **Redis** (optional, for refresh token storage)
- **Git**

## 🚀 Installation

### 1. Clone the Repository

```bash
git clone <repository-url>
cd MERN
```

### 2. Install Backend Dependencies

```bash
cd backend
npm install
```

### 3. Install Frontend Dependencies

```bash
cd ../frontend
npm install
```

## ⚙️ Configuration

### Backend Configuration

Create a `.env` file in the `backend` directory:

```env
# Server
PORT=5000
NODE_ENV=development
BACKEND_URL=http://localhost:5000
FRONTEND_URL=http://localhost:5173

# Database
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASS=your_mysql_password
DB_NAME=mern_assignment

# JWT Secrets
JWT_ACCESS_SECRET=your_access_token_secret_key_here
JWT_REFRESH_SECRET=your_refresh_token_secret_key_here
ACCESS_TOKEN_EXPIRY=15m
REFRESH_TOKEN_EXPIRY=7d

# Redis (Optional)
REDIS_URL=redis://localhost:6379

# Email Configuration (for email verification and password reset)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password
EMAIL_FROM=noreply@yourapp.com

# OR use Ethereal Email for testing (set USE_ETHEREAL=true)
USE_ETHEREAL=false

# Google OAuth (for Google login)
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
GOOGLE_CALLBACK_URL=http://localhost:5000/auth/google/callback
```

### Frontend Configuration

The frontend automatically uses `http://localhost:5000` as the API base URL. If you need to change it, edit `frontend/src/services/api.js`.

### Database Setup

1. Create MySQL database:

```sql
CREATE DATABASE mern_assignment;
```

2. The application will automatically create tables using Sequelize sync on startup.

### Google OAuth Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project
3. Enable Google+ API
4. Create OAuth 2.0 credentials
5. Add authorized redirect URI: `http://localhost:5000/auth/google/callback`
6. Copy Client ID and Client Secret to `.env`

## 🏃 Running the Application

### Start Backend Server

```bash
cd backend
npm run dev
```

The backend will run on `http://localhost:5000`

### Start Frontend Development Server

```bash
cd frontend
npm run dev
```

The frontend will run on `http://localhost:5173`

### Access the Application

Open your browser and navigate to: `http://localhost:5173`

## 📡 API Endpoints

### Authentication Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/auth/register` | Register new user | No |
| GET | `/auth/verify-email` | Verify email address | No |
| POST | `/auth/login` | Login user | No |
| POST | `/auth/refresh-token` | Refresh access token | No |
| POST | `/auth/logout` | Logout user | Yes |
| GET | `/auth/google` | Initiate Google OAuth | No |
| GET | `/auth/google/callback` | Google OAuth callback | No |
| POST | `/auth/request-password-reset` | Request password reset | No |
| POST | `/auth/reset-password` | Reset password | No |

### User Endpoints

| Method | Endpoint | Description | Auth Required | Role |
|--------|----------|-------------|---------------|------|
| GET | `/users` | Get all users (paginated) | Yes | Admin |
| GET | `/users/me` | Get current user profile | Yes | User/Admin |
| GET | `/users/:id` | Get user by ID | Yes | User/Admin |
| PUT | `/users/me` | Update current user profile | Yes | User/Admin |
| DELETE | `/users/:id` | Delete user | Yes | Admin |

## 🔄 Application Flow

### 1. User Registration Flow

1. User navigates to `/register`
2. Fills registration form (name, email, password, optional profile image)
3. Profile image preview shown before submission
4. Backend validates data using express-validator
5. User created in MySQL database with `isVerified: false`
6. Email verification link sent to user's email
7. Verification link displayed on registration page (development mode)
8. User clicks verification link
9. Email verified, `isVerified` set to `true`
10. User can now login

### 2. Login Flow

1. User navigates to `/login`
2. Enters email and password
3. Backend checks if email is verified
4. If verified, JWT tokens generated (access + refresh)
5. Tokens stored in localStorage
6. User redirected based on role:
   - Admin → `/admin/users`
   - User → `/profile`

### 3. Google OAuth Flow

1. User clicks "Continue with Google" button
2. Redirected to Google authentication page
3. User authenticates with Google
4. Google redirects back to `/auth/google/callback`
5. Backend creates/finds user account
6. JWT tokens generated
7. Redirected to frontend with tokens in URL
8. Frontend stores tokens and redirects user

### 4. Password Reset Flow

1. User navigates to `/request-password-reset`
2. Enters email address
3. Backend sends password reset link to email
4. User clicks link in email
5. Redirected to `/reset-password` with token
6. User enters new password
7. Password updated in database
8. User redirected to login

### 5. Admin User Management Flow

1. Admin logs in and navigates to `/admin/users`
2. Sees paginated list of all users
3. Can search users by name or email
4. Can view any user profile by clicking "View"
5. Can delete users (with confirmation)
6. Pagination controls for navigating pages

## 🎯 Features Overview

### Email Verification
- Users must verify email before login
- Verification link sent via email
- Link expires after 24 hours
- Verification link also shown on registration page (dev mode)

### Profile Image Upload
- Upload profile image during registration
- Update profile image in profile page
- Image preview before submission
- Images stored in `/backend/uploads`
- Images served statically

### Search & Pagination
- Search users by name or email
- Real-time search with debouncing
- Pagination with 10 users per page
- Previous/Next navigation
- Shows current page and total pages

### Role-Based Access Control
- Admin role: Full access to all features
- User role: Limited to own profile
- Protected routes based on role
- Admin-only routes (e.g., `/admin/users`)
- Role checked on both frontend and backend

### Form Validation
- **Frontend**: React Hook Form with real-time validation
- **Backend**: Express-validator for server-side validation
- Error messages displayed below inputs
- Invalid inputs highlighted with red borders

### Responsive Design
- Mobile-first approach
- Breakpoints: `sm:` (640px), `md:` (768px), `lg:` (1024px)
- Responsive navigation menu
- Responsive tables (horizontal scroll on mobile)
- Responsive forms and layouts

## 🐛 Troubleshooting

### Backend Issues

**MySQL Connection Error**
- Ensure MySQL is running
- Check database credentials in `.env`
- Verify database exists: `CREATE DATABASE mern_assignment;`

**Redis Connection Error**
- Redis is optional - app works without it
- If you want Redis, ensure it's running: `redis-server`
- Or remove `REDIS_URL` from `.env` to disable Redis

**Port Already in Use**
- Change `PORT` in `.env` file
- Or stop the process using port 5000

**Email Not Sending**
- Check SMTP credentials in `.env`
- For Gmail, use App Password (not regular password)
- Or use Ethereal Email for testing: `USE_ETHEREAL=true`

### Frontend Issues

**API Connection Error**
- Ensure backend is running on `http://localhost:5000`
- Check CORS configuration in backend
- Verify `FRONTEND_URL` in backend `.env`

**Build Errors**
- Delete `node_modules` and `package-lock.json`
- Run `npm install` again
- Clear browser cache

**Verification Link Not Showing**
- Check browser console for errors
- Verify backend is returning `verificationLink` in response
- Check network tab in browser dev tools

## 📚 Assignment Requirements

This project fulfills all MERN stack assignment requirements:

### ✅ Application Flow Requirements
1. ✅ User Registration and Authentication with email verification
2. ✅ Password Reset functionality
3. ✅ Social Login with Google (OAuth)
4. ✅ Role-Based Access Control (RBAC)
5. ✅ Pagination and Search
6. ✅ React-Hook-Form for form validation
7. ✅ Responsive Design

### ✅ Backend Technical Requirements
1. ✅ MySQL database using Sequelize ORM
2. ✅ Redis for caching (refresh tokens)
3. ✅ JWT authentication with refresh token
4. ✅ Multer for file uploads
5. ✅ Express-validator for request validation
6. ✅ Lazy loading implementation
7. ✅ Google OAuth integration

### ✅ Frontend Technical Requirements
1. ✅ React.js frontend application
2. ✅ Pagination implementation
3. ✅ Search feature
4. ✅ Image upload with preview
5. ✅ React-Hook-Form library
6. ✅ Axios for API requests
7. ✅ Responsive design

## 📝 Additional Notes

### Development vs Production

- In development, verification links are shown on registration page
- In production, users should only receive links via email
- Set `NODE_ENV=production` for production mode

### Security Considerations

- JWT secrets should be strong and unique
- Never commit `.env` files to version control
- Use HTTPS in production
- Implement rate limiting for production
- Sanitize user inputs

### Database Migrations

Currently using `sequelize.sync()` for development. For production:
- Use Sequelize migrations
- Set `force: false` and `alter: false` in production
- Create migration files for schema changes

## 👤 Default Users

After first registration, you can manually set a user as admin in the database:

```sql
UPDATE users SET role = 'admin' WHERE email = 'your_email@example.com';
```

## 📄 License

This project is created for educational purposes as part of a MERN stack assignment.

## 🤝 Contributing

This is an assignment project. For questions or issues, please contact the repository owner.

## 📧 Support

For issues or questions:
1. Check the troubleshooting section
2. Review the code comments
3. Check browser console and server logs
4. Verify all environment variables are set correctly

---

**Built with ❤️ using MERN Stack**

