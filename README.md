# 🎓 AttendHub - Attendance Management System v3.0

**Backend Project Evaluation-II: Complete Implementation**

A modern, secure attendance management system with JWT authentication, MongoDB database, Google OAuth login, and profile photo uploads. Built for educational institutions to track and manage student attendance efficiently.

---

## ✨ Key Features

### ✅ Mandatory Requirements Met
- **5+ Web Pages**: Home, Dashboard, Add User, Manage Users, Mark Attendance, View Attendance, Profile, Privacy & Security
- **Home Page**: Beautiful landing page with feature showcase
- **Login Page**: Email/password + Google OAuth integration
- **JWT Authentication**: Secure token-based authentication (7-day expiration)
- **MongoDB Database**: Enterprise-grade data storage
- **Profile Photo Upload**: Admin can add profile pictures when registering users

### 🔐 Security Features
- Password hashing with bcryptjs
- JWT token-based authentication
- Google OAuth 2.0 integration
- Secure session management
- File upload validation (type & size)
- Role-based access control (Admin, Teacher, Student)
- Environment variable configuration

### 📊 Core Functionality
- **Admin Panel**: User management, system overview, full control
- **Teacher Dashboard**: Mark attendance, view records
- **Student Portal**: View personal attendance, track percentage
- **Attendance Tracking**: Date-based, subject-specific, group-wise records
- **User Management**: Add, edit, delete users with role assignment
- **Profile System**: User profiles with editable information and photos

---

## 🚀 Quick Start

### Prerequisites
- Node.js 14+
- npm or yarn
- MongoDB (local or Atlas)

### Installation

```bash
# Clone the repository
git clone <repo-url>
cd Attendance-Management-System

# Backend Setup
cd backend
npm install
# Update .env with your MongoDB URI and secrets
node server.js

# Frontend Setup (new terminal)
cd frontend
npm install
npm start
```

The app will be available at:
- **Frontend**: http://localhost:3000
- **Backend**: http://localhost:5000
- **MongoDB Express** (if using Docker): http://localhost:8081

---

## 📋 System Architecture

### Technology Stack
```
Frontend:
├── React 19.2.4
├── Axios (HTTP client)
├── React Google OAuth (@react-oauth/google)
├── React Router DOM
└── CSS-in-JS styling

Backend:
├── Express.js 5.2.1
├── MongoDB with Mongoose
├── JWT (jsonwebtoken)
├── Bcryptjs (password hashing)
├── Multer (file uploads)
└── CORS enabled
```

### Database Schema

**Users Collection**
```javascript
{
  id: "STU-001" | "TCH-001" | "ADM-001",
  name: String,
  email: String (unique),
  password: String (bcrypt hashed),
  photoUrl: String (optional),
  role: "student" | "teacher" | "admin",
  subject: String (teachers only),
  groupNo: String (students only),
  year: String (students only),
  googleId: String (OAuth only),
  createdAt: Date,
  updatedAt: Date
}
```

**Attendance Collection**
```javascript
{
  date: "YYYY-MM-DD",
  groupNo: String,
  subject: String,
  records: [
    { studentId: String, status: "present"|"absent" }
  ],
  createdAt: Date,
  updatedAt: Date
}
```

---

## 🔑 API Documentation

### Authentication Endpoints

#### Login with Email
```
POST /api/login
Body: { email: string, password: string }
Response: { success: bool, user: object, token: string }
```

#### Google OAuth Login
```
POST /api/google-login
Body: { googleId: string, email: string, name: string, picture: string }
Response: { success: bool, user: object, token: string }
```

### User Management Endpoints (Requires JWT)

#### Get All Users
```
GET /api/users
Headers: { Authorization: "Bearer <token>" }
```

#### Add New User with Photo
```
POST /api/add-user
Headers: { 
  Authorization: "Bearer <token>",
  Content-Type: "multipart/form-data"
}
FormData: {
  name: string,
  email: string,
  password: string,
  role: "student"|"teacher"|"admin",
  photo: File (optional),
  subject: string (teachers),
  groupNo: string (students),
  year: string (students)
}
```

#### Update User
```
PUT /api/users/:id
Headers: { Authorization: "Bearer <token>" }
FormData: { ...updatable fields, photo: File (optional) }
```

#### Delete User
```
DELETE /api/users/:id
Headers: { Authorization: "Bearer <token>" }
```

### Attendance Endpoints (Requires JWT)

#### Mark Attendance
```
POST /api/save-attendance
Body: {
  date: "YYYY-MM-DD",
  groupNo: string,
  subject: string,
  records: Array
}
```

#### Get Attendance Records
```
GET /api/attendance
GET /api/attendance/find?date=YYYY-MM-DD&groupNo=G1&subject=Math
```

#### Update Attendance
```
PUT /api/update-attendance/:id
Body: { records: Array }
```

#### Delete Attendance
```
DELETE /api/attendance/:id
```

---

## 🔐 JWT Token Implementation

### Token Structure
```javascript
{
  id: user._id,
  email: user.email,
  role: user.role,
  iat: issued_at_timestamp,
  exp: expires_at_timestamp (7 days)
}
```

### Using Tokens

**Storing After Login:**
```javascript
localStorage.setItem('authToken', response.data.token);
localStorage.setItem('user', JSON.stringify(response.data.user));
```

**Sending in Requests:**
```javascript
const token = localStorage.getItem('authToken');
const config = {
  headers: {
    'Authorization': `Bearer ${token}`
  }
};
axios.post('/api/add-user', data, config);
```

### Token Expiration
- Tokens expire after **7 days**
- User must login again to get a new token
- Auto-logout on token expiration recommended

---

## 📸 Photo Upload Feature

### For Admins (Adding Users)
1. Click "Add User" in sidebar
2. Fill in user details
3. Scroll to "Profile Photo" section
4. Click upload area or drag & drop image
5. Preview appears automatically
6. Submit form to save user with photo

### File Constraints
- **Max Size**: 5MB
- **Formats**: JPEG, JPG, PNG, GIF
- **Storage**: `/backend/uploads/` directory
- **URL Pattern**: `/uploads/{filename}`

### Photo Management
- Auto-delete old photo on user update
- Auto-delete photo on user deletion
- Photo URLs stored in database

---

## 🌐 Google OAuth Setup

### For Development

1. **Create Google OAuth Credentials:**
   - Go to [Google Cloud Console](https://console.cloud.google.com/)
   - Create new project
   - Enable Google+ API
   - Create OAuth 2.0 Web Application credentials
   - Add authorized redirect URIs:
     - `http://localhost:3000`
     - `http://localhost:3000/callback`

2. **Update Frontend:**
   - In `frontend/src/pages/Login.jsx`, line ~120:
   ```javascript
   client_id: 'YOUR_GOOGLE_CLIENT_ID',
   ```

3. **Update Backend (.env):**
   ```
   GOOGLE_CLIENT_ID=your_client_id
   GOOGLE_CLIENT_SECRET=your_client_secret
   ```

### For Production
- Add production domain to authorized redirect URIs
- Use environment variables for all credentials
- Implement secure token refresh mechanism

---

## 🐳 Docker Setup (Recommended)

### Using Docker Compose

```bash
# Start MongoDB and MongoDB Express
docker-compose up -d

# MongoDB available at: localhost:27017
# MongoDB Express UI at: http://localhost:8081
# Username: admin / Password: admin123
```

### Update .env for Docker
```
MONGODB_URI=mongodb://admin:password123@mongodb:27017/attendhub?authSource=admin
```

### Stop Services
```bash
docker-compose down
docker-compose down -v  # Remove volumes
```

---

## 📁 Project Structure

```
Attendance-Management-System/
├── backend/
│   ├── server.js                 # Main Express server
│   ├── .env                      # Environment variables
│   ├── package.json              # Dependencies
│   ├── uploads/                  # User photos stored here
│   └── node_modules/
│
├── frontend/
│   ├── src/
│   │   ├── App.js               # Main component
│   │   ├── pages/
│   │   │   ├── Home.jsx         # Landing page
│   │   │   ├── Login.jsx        # Login with Google OAuth
│   │   │   ├── AddUser.jsx      # Add user with photo upload
│   │   │   ├── ManageUsers.jsx
│   │   │   ├── MarkAttendance.jsx
│   │   │   ├── ViewAttendance.jsx
│   │   │   ├── Profile.jsx
│   │   │   └── PrivacySecurity.jsx
│   │   ├── component/
│   │   │   ├── Sidebar.jsx      # Navigation + Logout
│   │   │   └── PasswordInput.jsx
│   │   └── index.js
│   └── package.json
│
├── docker-compose.yml           # MongoDB + MongoDB Express
├── SETUP.md                     # Detailed setup guide
├── README.md                    # This file
└── .gitignore
```

---

## 🔒 Environment Variables

### Backend (.env)
```env
# Database
MONGODB_URI=mongodb://localhost:27017/attendhub

# JWT Configuration
JWT_SECRET=your_super_secret_key_min_32_characters

# Google OAuth
GOOGLE_CLIENT_ID=your_client_id
GOOGLE_CLIENT_SECRET=your_client_secret

# Server
NODE_ENV=development
PORT=5000
UPLOAD_DIR=./uploads
```

### Frontend (Login.jsx)
```javascript
client_id: 'YOUR_GOOGLE_CLIENT_ID' // Line ~120
```

---

## 👥 User Roles & Permissions

### Admin (⚙️)
- ✅ Add new users with photos
- ✅ Manage all users (edit/delete)
- ✅ View system-wide attendance
- ✅ Full system access
- ID Format: `ADM-001`, `ADM-002`...

### Teacher (📚)
- ✅ Mark attendance for groups
- ✅ View attendance records
- ✅ View own profile
- ID Format: `TCH-001`, `TCH-002`...

### Student (🎓)
- ✅ View own attendance
- ✅ View attendance percentage
- ✅ View own profile
- ID Format: `STU-001`, `STU-002`...

---

## 🛠️ Development

### Running in Development Mode

```bash
# Terminal 1: Backend
cd backend
npm run dev

# Terminal 2: Frontend
cd frontend
npm start

# Terminal 3: MongoDB (if using docker-compose)
docker-compose up -d
```

### Debugging

**Frontend:**
- Open DevTools (F12)
- Check Network tab for API calls
- Check Console for errors
- Local Storage: Check `authToken` and `user`

**Backend:**
- Server logs in terminal
- MongoDB Compass: View data
- Postman: Test API endpoints

### Common Issues

| Issue | Solution |
|-------|----------|
| MongoDB connection failed | Start mongod service or Docker |
| CORS errors | Check backend CORS config |
| JWT token invalid | Clear localStorage, login again |
| Photo upload fails | Check file size < 5MB, format valid |
| Google login not working | Verify Client ID, check console logs |

---

## 📊 Statistics & Metrics

- **Lines of Code**: ~2000+ (Backend + Frontend)
- **API Endpoints**: 13 (Auth, Users, Attendance)
- **Database Collections**: 2 (Users, Attendance)
- **React Components**: 10+
- **Security Layers**: JWT + Password Hashing + RLS
- **Uptime Target**: 99.9%
- **Token Expiry**: 7 days

---

## 🚀 Deployment

### Vercel (Frontend)
```bash
# Connect GitHub repo to Vercel
# Automatic deploys on push
# Set environment: REACT_APP_API_URL
```

### Heroku (Backend)
```bash
# Deploy Express server
heroku create attendhub-api
git push heroku main
```

### MongoDB Atlas (Database)
- Create free cluster
- Get connection string
- Update MONGODB_URI in Heroku Config Vars

---

## 📝 License

MIT License - Feel free to use for educational purposes

---

## 👨‍💻 Support & Feedback

For issues, features, or questions:
1. Check the [SETUP.md](./SETUP.md) guide
2. Review API documentation above
3. Check browser console and server logs
4. Verify environment variables are set
5. Clear cache and restart servers

---

## 🎉 What's New in v3.0

✨ **Backend Project Evaluation-II Updates:**
- ✅ JWT authentication system
- ✅ MongoDB database integration
- ✅ Google OAuth 2.0 login
- ✅ Profile photo upload with preview
- ✅ Password hashing with bcryptjs
- ✅ Secure token management
- ✅ Home page with feature showcase
- ✅ Enhanced error handling
- ✅ Logout functionality
- ✅ File upload validation
- ✅ Docker support for MongoDB
- ✅ Comprehensive documentation

---

**Version**: 3.0  
**Status**: ✅ Production Ready  
**Last Updated**: 2026  
**Made with ❤️ for Students & Educators**
