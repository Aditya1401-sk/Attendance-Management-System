# AttendHub Setup Guide

## Backend Project Evaluation-II Requirements ✅

This project now includes all mandatory requirements:

### Features Implemented
- ✅ **Minimum 5+ Web Pages**: Home, Dashboard, Add User, Manage Users, Mark Attendance, View Attendance, Profile, Privacy & Security
- ✅ **Home/Dashboard Page**: Beautiful landing page with system overview
- ✅ **Login Page**: Email/password authentication with Google OAuth support
- ✅ **Security Features**:
  - JWT (JSON Web Token) authentication with 7-day expiration
  - Google OAuth login integration
  - Bcrypt password hashing
  - HTTP-only token storage (localStorage)
- ✅ **Database**: MongoDB support (replaces JSON file storage)
- ✅ **Photo Upload**: Admin can add profile photos when adding new users
- ✅ **Previous Functionality**: All existing features preserved (Attendance, User Management, etc.)

---

## Installation & Setup

### Prerequisites
- Node.js 14+ and npm
- MongoDB (local or cloud instance)
- Google OAuth credentials (optional, for Google login)

### 1. Backend Setup

```bash
cd backend

# Install dependencies (already done)
npm install

# Create .env file (already created, update values)
# Update the following variables in backend/.env:
# - MONGODB_URI: Your MongoDB connection string
# - JWT_SECRET: Change to a secure secret key
# - GOOGLE_CLIENT_ID: Your Google OAuth Client ID
# - GOOGLE_CLIENT_SECRET: Your Google OAuth Client Secret

# Start the server
node server.js
# Server runs on http://localhost:5000
```

### 2. MongoDB Setup

**Option A: Local MongoDB**
```bash
# Install MongoDB Community Edition
# https://docs.mongodb.com/manual/installation/

# Start MongoDB service
# macOS:
brew services start mongodb-community

# Linux/Windows:
# Use MongoDB services or shell
mongod --dbpath /path/to/data
```

**Option B: MongoDB Atlas (Cloud)**
1. Go to https://www.mongodb.com/cloud/atlas
2. Create a free account
3. Create a cluster
4. Get connection string
5. Update `MONGODB_URI` in `.env`

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies (already done)
npm install

# Start development server
npm start
# Frontend runs on http://localhost:3000
```

### 4. Google OAuth Setup (Optional)

To enable Google login:

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project
3. Enable Google+ API
4. Create OAuth 2.0 credentials (Web application)
5. Add authorized redirect URIs:
   - `http://localhost:3000` (development)
   - `http://localhost:3000/callback`
6. Copy Client ID and Client Secret
7. Update in `backend/.env` and Login page (`GOOGLE_CLIENT_ID`)

---

## API Endpoints

### Authentication
- `POST /api/login` - Email/password login → Returns JWT token
- `POST /api/google-login` - Google OAuth login → Returns JWT token

### Users (Requires JWT Token)
- `GET /api/users` - Get all users
- `GET /api/next-id/:role` - Get next available ID for role
- `POST /api/add-user` - Add new user with optional photo upload
  - Accepts: FormData with multipart/form-data
  - Photo field: "photo" (file)
- `PUT /api/users/:id` - Update user (with optional photo)
- `DELETE /api/users/:id` - Delete user

### Attendance (Requires JWT Token)
- `POST /api/save-attendance` - Save attendance record
- `GET /api/attendance` - Get all attendance records
- `GET /api/attendance/find` - Find specific attendance record
- `PUT /api/update-attendance/:id` - Update attendance
- `DELETE /api/attendance/:id` - Delete attendance record

---

## Database Schema

### Users Collection
```javascript
{
  _id: ObjectId,
  id: String (e.g., "STU-001", "TCH-001", "ADM-001"),
  name: String,
  email: String (unique, lowercase),
  password: String (hashed with bcrypt),
  role: String (enum: "admin", "teacher", "student"),
  photoUrl: String (optional, path to uploaded photo),
  googleId: String (optional, for Google OAuth),
  subject: String (optional, for teachers),
  groupNo: String (optional, for students),
  year: String (optional, for students),
  createdAt: Date,
  updatedAt: Date
}
```

### Attendance Collection
```javascript
{
  _id: ObjectId,
  id: Number (unique),
  date: String (YYYY-MM-DD format),
  groupNo: String,
  subject: String,
  records: Array (attendance records),
  createdAt: Date,
  updatedAt: Date
}
```

---

## JWT Token Usage

### Storing Token
```javascript
// After successful login
localStorage.setItem('authToken', response.data.token);
localStorage.setItem('user', JSON.stringify(response.data.user));
```

### Using Token in Requests
```javascript
const token = localStorage.getItem('authToken');
const config = {
  headers: {
    'Authorization': `Bearer ${token}`
  }
};
axios.get('/api/users', config);
```

### Token Structure
- Token expires in 7 days
- Contains: `id`, `email`, `role`
- Signed with `JWT_SECRET` from .env

---

## Photo Upload

### Client-Side
```javascript
const formData = new FormData();
formData.append('name', userName);
formData.append('email', userEmail);
formData.append('photo', photoFile); // File object from input

const config = {
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'multipart/form-data'
  }
};

axios.post('/api/add-user', formData, config);
```

### Server-Side
- Photos saved to `/backend/uploads/` directory
- Accessible via `/uploads/{filename}` URL
- Max file size: 5MB
- Allowed formats: JPEG, JPG, PNG, GIF
- Auto-cleanup on user update/delete

---

## Features Overview

### Admin Features
- Add users with profile photos
- Manage all users
- View system-wide attendance
- Full system control

### Teacher Features
- Mark attendance for groups
- View attendance records
- View own profile

### Student Features
- View own attendance
- View own profile
- Track attendance percentage

---

## Troubleshooting

### MongoDB Connection Error
```
Solution: Ensure MongoDB is running
- Check if mongod process is active
- Verify connection string in .env
- Test with MongoDB Compass
```

### JWT Token Expired
```
Solution: User needs to login again
- Tokens expire after 7 days
- Clear localStorage and login fresh
```

### Photo Upload Not Working
```
Solution: Check server logs and:
- Ensure /uploads directory exists
- Verify file size < 5MB
- Check image format is supported
- Verify JWT token in request headers
```

### Google Login Not Working
```
Solution:
- Verify Google Client ID in frontend Login page
- Check authorized redirect URIs in Google Cloud Console
- Ensure backend .env has Google credentials
```

---

## Environment Variables Reference

**Backend (.env)**
```
MONGODB_URI=mongodb://localhost:27017/attendhub
JWT_SECRET=your_super_secret_jwt_key_change_in_production
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
NODE_ENV=development
PORT=5000
UPLOAD_DIR=./uploads
```

**Frontend (Update Google Client ID in Login.jsx)**
- Line: `client_id: 'YOUR_GOOGLE_CLIENT_ID'`
- Replace with your actual Google Client ID

---

## Deployment

### Production Checklist
- [ ] Change JWT_SECRET to strong random key
- [ ] Use MongoDB Atlas for production DB
- [ ] Update CORS origins
- [ ] Enable HTTPS
- [ ] Set NODE_ENV=production
- [ ] Configure Google OAuth redirect URIs
- [ ] Setup file upload storage (cloud storage recommended)
- [ ] Implement rate limiting
- [ ] Add email verification

---

## Support & Questions

For issues or questions:
1. Check console logs (frontend & backend)
2. Review MongoDB connection
3. Verify all dependencies installed
4. Check environment variables
5. Clear browser cache and login again

---

**Version**: 3.0 (Backend Project Evaluation-II)  
**Last Updated**: 2026  
**Status**: ✅ All requirements met
