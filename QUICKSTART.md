# 🚀 AttendHub Quick Start (5 minutes)

## Step 1: Download MongoDB (Choose One)

### Option A: Using Docker (Easiest)
```bash
# Requires: Docker installed
docker-compose up -d
# MongoDB runs on localhost:27017
# Admin UI on http://localhost:8081
```

### Option B: Local MongoDB
```bash
# macOS
brew install mongodb-community
brew services start mongodb-community

# Linux / Windows - Download from https://www.mongodb.com/try/download/community
mongod  # Start in another terminal
```

### Option C: MongoDB Atlas (Cloud)
1. Go to https://www.mongodb.com/cloud/atlas
2. Create free account → Create cluster
3. Copy connection string
4. Update `backend/.env` → `MONGODB_URI`

---

## Step 2: Setup Backend

```bash
cd backend

# Install dependencies
npm install

# Update .env file
# Replace MONGODB_URI with your connection string
# Keep JWT_SECRET as is (or change if needed)

# Start server
npm start
# ✅ Server running on http://localhost:5000
```

**Console should show:**
```
✅ MongoDB connected
🚀 AttendHub Server running on http://localhost:5000
📦 Using MongoDB for storage
🔐 JWT authentication enabled
```

---

## Step 3: Setup Frontend

```bash
# Open NEW TERMINAL
cd frontend

# Install dependencies
npm install

# Start dev server
npm start
# ✅ App opens on http://localhost:3000
```

---

## Step 4: Login & Explore

### Default Test Account
```
Email: admin@test.com
Password: admin123
Role: Admin
```

**First Time?**
1. App opens at http://localhost:3000
2. You'll see Login page
3. Click "Dashboard" role pill
4. Enter email: `admin@test.com`, password: `admin123`
5. Click "🚀 Enter Dashboard"

---

## Step 5: Key Features to Try

### As Admin (After Login)
1. **Home Page** - See system overview
2. **Dashboard** - View stats and status
3. **Add User** - Add student with photo
   - Upload profile picture for the user
   - Set role, group, year
4. **Manage Users** - Edit or delete users
5. **Mark Attendance** - Record attendance

### As Teacher
1. **Mark Attendance** - Check in students
2. **View Records** - See attendance history

### As Student
1. **My Attendance** - View your attendance
2. **My Profile** - See your information

---

## 🆘 Troubleshooting

| Problem | Fix |
|---------|-----|
| Backend won't start | ✅ Check MongoDB is running |
| Can't login | ✅ Make sure `admin@test.com` exists in DB |
| Frontend won't start | ✅ Check port 3000 is free |
| Photo upload fails | ✅ Check file < 5MB, format: PNG/JPG/GIF |
| CORS error | ✅ Restart both servers |

---

## 📚 Learn More

- **Full Setup Guide**: See [SETUP.md](./SETUP.md)
- **Complete Documentation**: See [README.md](./README.md)
- **API Docs**: Check [README.md](./README.md#-api-documentation)

---

## 🔑 Environment Variables Reference

**You Only Need To Change:**

File: `backend/.env`
```
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=any_secret_key_32_chars_plus
```

Everything else already configured! ✨

---

## ✅ Verify Everything Works

**Backend Terminal Should Show:**
```
✅ MongoDB connected
🚀 AttendHub Server running on http://localhost:5000
📦 Using MongoDB for storage
🔐 JWT authentication enabled
```

**Frontend Should Show:**
- Login page loads
- Can see "Dashboard" buttons
- Can see "Home" when logged in

**Database:**
- Check MongoDB Express: http://localhost:8081
- Login: admin/admin123
- See `attendhub` database with `users` collection

---

## 🎉 You're Done!

Your AttendHub system is now running:
- ✅ Backend API: http://localhost:5000
- ✅ Frontend UI: http://localhost:3000
- ✅ Database: localhost:27017
- ✅ Admin UI: http://localhost:8081

**Start by adding a user and uploading a profile photo!** 📸

---

**Questions?** Check [SETUP.md](./SETUP.md) for detailed information.
