const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const bcryptjs = require('bcryptjs');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

const app = express();

// ─────────────────────────────────────────
//  MIDDLEWARE
// ─────────────────────────────────────────
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// ─────────────────────────────────────────
//  MULTER SETUP FOR FILE UPLOADS
// ─────────────────────────────────────────
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'profile-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB max
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  }
});

// ─────────────────────────────────────────
//  DATABASE CONNECTION
// ─────────────────────────────────────────
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/attendhub', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
  .then(() => console.log('✅ MongoDB connected'))
  .catch(err => {
    console.error('❌ MongoDB connection error:', err);
    console.log('⚠️  Using in-memory storage fallback');
  });

// ─────────────────────────────────────────
//  MONGOOSE SCHEMAS
// ─────────────────────────────────────────
const userSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, sparse: true },
  role: { type: String, enum: ['admin', 'teacher', 'student'], required: true },
  subject: { type: String, sparse: true },
  groupNo: { type: String, sparse: true },
  year: { type: String, sparse: true },
  photoUrl: { type: String, default: null },
  googleId: { type: String, sparse: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

const attendanceSchema = new mongoose.Schema({
  id: { type: Number, required: true, unique: true },
  date: { type: String, required: true },
  groupNo: { type: String, required: true },
  subject: { type: String, required: true },
  records: { type: Array, required: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

const User = mongoose.model('User', userSchema);
const Attendance = mongoose.model('Attendance', attendanceSchema);

// ─────────────────────────────────────────
//  HELPER FUNCTIONS
// ─────────────────────────────────────────
const JWT_SECRET = process.env.JWT_SECRET || 'fallback_secret_key';

const generateToken = (user) => {
  return jwt.sign(
    { id: user._id, email: user.email, role: user.role },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
};

const verifyToken = (token) => {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (err) {
    return null;
  }
};

const getNextRoleId = async (role) => {
  const prefix = role === 'student' ? 'STU' : role === 'teacher' ? 'TCH' : 'ADM';
  const users = await User.find({ role });
  const roleUsers = users.filter(u => u.id.startsWith(prefix));
  
  if (roleUsers.length === 0) return `${prefix}-001`;
  
  const numbers = roleUsers
    .map(u => parseInt(u.id.split('-')[1]))
    .filter(n => !isNaN(n));
  
  const next = Math.max(...numbers) + 1;
  return `${prefix}-${String(next).padStart(3, '0')}`;
};

// Middleware to verify JWT
const authMiddleware = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) {
    return res.status(401).json({ success: false, message: 'No token provided' });
  }

  const decoded = verifyToken(token);
  if (!decoded) {
    return res.status(401).json({ success: false, message: 'Invalid token' });
  }

  req.user = decoded;
  next();
};

// ─────────────────────────────────────────
//  AUTH ROUTES
// ─────────────────────────────────────────

// LOGIN WITH EMAIL & PASSWORD
app.post('/api/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({ 
        success: false, 
        message: 'Email and password are required.' 
      });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    
    if (!user) {
      return res.status(401).json({ 
        success: false, 
        message: 'Invalid email or password.' 
      });
    }

    // Check password (if user has password - not google auth)
    if (user.password) {
      const passwordMatch = await bcryptjs.compare(password, user.password);
      if (!passwordMatch) {
        return res.status(401).json({ 
          success: false, 
          message: 'Invalid email or password.' 
        });
      }
    }

    const token = generateToken(user);
    const userObj = user.toObject();
    delete userObj.password;

    res.json({ 
      success: true, 
      user: userObj,
      token 
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ 
      success: false, 
      message: 'Server error during login.' 
    });
  }
});

// GOOGLE LOGIN
app.post('/api/google-login', async (req, res) => {
  try {
    const { googleId, email, name, picture } = req.body;

    if (!googleId || !email) {
      return res.status(400).json({ 
        success: false, 
        message: 'Google ID and email are required.' 
      });
    }

    let user = await User.findOne({ googleId });

    if (!user) {
      // Create new user if doesn't exist
      const nextId = await getNextRoleId('student');
      user = new User({
        id: nextId,
        name,
        email: email.toLowerCase(),
        googleId,
        photoUrl: picture,
        role: 'student',
        groupNo: 'G1',
        year: new Date().getFullYear().toString(),
      });
      await user.save();
    } else {
      // Update user if picture changed
      if (picture && !user.photoUrl) {
        user.photoUrl = picture;
        await user.save();
      }
    }

    const token = generateToken(user);
    const userObj = user.toObject();
    delete userObj.password;

    res.json({ 
      success: true, 
      user: userObj,
      token 
    });
  } catch (err) {
    console.error('Google login error:', err);
    res.status(500).json({ 
      success: false, 
      message: 'Server error during Google login.' 
    });
  }
});

// ─────────────────────────────────────────
//  USERS ROUTES
// ─────────────────────────────────────────

// GET ALL USERS
app.get('/api/users', async (req, res) => {
  try {
    const users = await User.find().select('-password');
    res.json(users);
  } catch (err) {
    console.error('Get users error:', err);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch users.' 
    });
  }
});

// GET NEXT ID FOR A ROLE
app.get('/api/next-id/:role', async (req, res) => {
  try {
    const { role } = req.params;
    
    if (!['student', 'teacher', 'admin'].includes(role)) {
      return res.status(400).json({ 
        success: false, 
        message: 'Invalid role.' 
      });
    }

    const nextId = await getNextRoleId(role);
    res.json({ success: true, nextId });
  } catch (err) {
    console.error('Get next ID error:', err);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to generate ID.' 
    });
  }
});

// ADD USER WITH OPTIONAL PHOTO UPLOAD
app.post('/api/add-user', authMiddleware, upload.single('photo'), async (req, res) => {
  try {
    const { role, email, name, password } = req.body;

    // Validate required fields
    if (!name || !email || !role) {
      return res.status(400).json({ 
        success: false, 
        message: 'Name, email and role are required.' 
      });
    }

    // Only admin can add users
    if (req.user.role !== 'admin') {
      return res.status(403).json({ 
        success: false, 
        message: 'Only admins can add users.' 
      });
    }

    // Validate role
    if (!['student', 'teacher', 'admin'].includes(role)) {
      return res.status(400).json({ 
        success: false, 
        message: 'Invalid role specified.' 
      });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ 
        success: false, 
        message: 'Invalid email format.' 
      });
    }

    // Check duplicate email
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      // Delete uploaded file if exists
      if (req.file) fs.unlinkSync(req.file.path);
      
      return res.status(409).json({
        success: false,
        message: `This email is already registered as a ${existingUser.role} — ${existingUser.name} (${existingUser.id}).`
      });
    }

    // Hash password if provided
    let hashedPassword = null;
    if (password) {
      hashedPassword = await bcryptjs.hash(password, 10);
    }

    // Generate role-specific ID
    const newId = await getNextRoleId(role);

    // Prepare user object
    const photoUrl = req.file ? `/uploads/${req.file.filename}` : null;
    const newUserData = {
      id: newId,
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      role,
      photoUrl,
    };

    // Add role-specific fields
    if (role === 'teacher' && req.body.subject) {
      newUserData.subject = req.body.subject;
    }
    if (role === 'student') {
      newUserData.groupNo = req.body.groupNo || 'G1';
      newUserData.year = req.body.year || new Date().getFullYear().toString();
    }

    const newUser = new User(newUserData);
    await newUser.save();

    const userObj = newUser.toObject();
    delete userObj.password;

    console.log(`✅ New ${role} added: ${name} (${newId})`);
    res.json({ success: true, user: userObj });

  } catch (err) {
    // Delete uploaded file on error
    if (req.file) {
      try {
        fs.unlinkSync(req.file.path);
      } catch (e) {}
    }
    
    console.error('Add user error:', err);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to add user.' 
    });
  }
});

// UPDATE USER
app.put('/api/users/:id', authMiddleware, upload.single('photo'), async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findById(id);

    if (!user) {
      if (req.file) fs.unlinkSync(req.file.path);
      return res.status(404).json({ 
        success: false, 
        message: 'User not found.' 
      });
    }

    // Check email uniqueness
    if (req.body.email && req.body.email !== user.email) {
      const emailTaken = await User.findOne({ 
        email: req.body.email.toLowerCase(),
        _id: { $ne: user._id }
      });
      
      if (emailTaken) {
        if (req.file) fs.unlinkSync(req.file.path);
        return res.status(409).json({
          success: false,
          message: `Email already in use by ${emailTaken.name} (${emailTaken.id}).`
        });
      }
    }

    // Update fields
    if (req.body.name) user.name = req.body.name;
    if (req.body.email) user.email = req.body.email.toLowerCase();
    if (req.body.password) user.password = await bcryptjs.hash(req.body.password, 10);
    if (req.body.subject) user.subject = req.body.subject;
    if (req.body.groupNo) user.groupNo = req.body.groupNo;
    if (req.body.year) user.year = req.body.year;
    
    // Update photo if new one uploaded
    if (req.file) {
      // Delete old photo if exists
      if (user.photoUrl) {
        const oldPhotoPath = path.join(__dirname, user.photoUrl);
        try {
          fs.unlinkSync(oldPhotoPath);
        } catch (e) {}
      }
      user.photoUrl = `/uploads/${req.file.filename}`;
    }

    user.updatedAt = new Date();
    await user.save();

    const userObj = user.toObject();
    delete userObj.password;

    console.log(`✏️ User updated: ${user.name} (${id})`);
    res.json({ 
      success: true, 
      message: 'User updated successfully.', 
      user: userObj 
    });

  } catch (err) {
    if (req.file) {
      try {
        fs.unlinkSync(req.file.path);
      } catch (e) {}
    }
    
    console.error('Update user error:', err);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to update user.' 
    });
  }
});

// DELETE USER
app.delete('/api/users/:id', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    
    // Only admin can delete users
    if (req.user.role !== 'admin') {
      return res.status(403).json({ 
        success: false, 
        message: 'Only admins can delete users.' 
      });
    }

    const user = await User.findByIdAndDelete(id);

    if (!user) {
      return res.status(404).json({ 
        success: false, 
        message: 'User not found.' 
      });
    }

    // Delete user's photo if exists
    if (user.photoUrl) {
      const photoPath = path.join(__dirname, user.photoUrl);
      try {
        fs.unlinkSync(photoPath);
      } catch (e) {}
    }

    console.log(`🗑️ User deleted: ${user.name} (${id})`);
    res.json({ 
      success: true, 
      message: `User ${user.name} deleted successfully.` 
    });

  } catch (err) {
    console.error('Delete user error:', err);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to delete user.' 
    });
  }
});

// ─────────────────────────────────────────
//  ATTENDANCE ROUTES
// ─────────────────────────────────────────

// SAVE ATTENDANCE
app.post('/api/save-attendance', authMiddleware, async (req, res) => {
  try {
    const { date, groupNo, subject, records } = req.body;

    if (!date || !groupNo || !subject || !records) {
      return res.status(400).json({ 
        success: false, 
        message: 'Date, group, subject and records are required.' 
      });
    }

    // Find or create attendance record
    let attendance = await Attendance.findOne({
      date,
      groupNo,
      subject
    });

    if (attendance) {
      attendance.records = records;
      attendance.updatedAt = new Date();
      await attendance.save();
      console.log(`🔄 Attendance updated: ${subject} - Group ${groupNo} - ${date}`);
      return res.json({ 
        success: true, 
        message: 'Attendance updated successfully.', 
        updated: true 
      });
    }

    const newRecord = new Attendance({
      id: Date.now(),
      date,
      groupNo,
      subject,
      records,
    });

    await newRecord.save();
    console.log(`📝 Attendance saved: ${subject} - Group ${groupNo} - ${date}`);
    res.json({ 
      success: true, 
      message: 'Attendance saved successfully.', 
      updated: false 
    });

  } catch (err) {
    console.error('Save attendance error:', err);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to save attendance.' 
    });
  }
});

// FIND ATTENDANCE BY DATE + GROUP + SUBJECT
app.get('/api/attendance/find', async (req, res) => {
  try {
    const { date, groupNo, subject } = req.query;

    if (!date || !groupNo || !subject) {
      return res.status(400).json({ 
        success: false, 
        message: 'Date, groupNo and subject are required.' 
      });
    }

    const record = await Attendance.findOne({
      date,
      groupNo,
      subject
    });

    if (record) {
      res.json({ success: true, record });
    } else {
      res.json({ 
        success: false, 
        message: 'No attendance record found for this date and group.' 
      });
    }

  } catch (err) {
    console.error('Find attendance error:', err);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to find attendance.' 
    });
  }
});

// GET ALL ATTENDANCE
app.get('/api/attendance', async (req, res) => {
  try {
    const attendance = await Attendance.find();
    res.json(attendance);
  } catch (err) {
    console.error('Get attendance error:', err);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch attendance.' 
    });
  }
});

// UPDATE ATTENDANCE BY ID
app.put('/api/update-attendance/:id', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const attendance = await Attendance.findByIdAndUpdate(
      id,
      { 
        records: req.body.records,
        updatedAt: new Date()
      },
      { new: true }
    );

    if (!attendance) {
      return res.status(404).json({ 
        success: false, 
        message: 'Attendance record not found.' 
      });
    }

    console.log(`✏️ Attendance updated: record ID ${id}`);
    res.json({ 
      success: true, 
      message: 'Attendance updated successfully.' 
    });

  } catch (err) {
    console.error('Update attendance error:', err);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to update attendance.' 
    });
  }
});

// DELETE ATTENDANCE BY ID
app.delete('/api/attendance/:id', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const attendance = await Attendance.findByIdAndDelete(id);

    if (!attendance) {
      return res.status(404).json({ 
        success: false, 
        message: 'Attendance record not found.' 
      });
    }

    console.log(`🗑️ Attendance deleted: record ID ${id}`);
    res.json({ 
      success: true, 
      message: 'Attendance record deleted successfully.' 
    });

  } catch (err) {
    console.error('Delete attendance error:', err);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to delete attendance.' 
    });
  }
});

// ─────────────────────────────────────────
//  START SERVER
// ─────────────────────────────────────────
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log('');
  console.log(`🚀 AttendHub Server running on http://localhost:${PORT}`);
  console.log('📦 Using MongoDB for storage');
  console.log('🔐 JWT authentication enabled');
  console.log('');
});
