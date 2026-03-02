const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());

const DB_PATH = path.join(__dirname, 'db.json');

const readDB = () => JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
const writeDB = (data) => fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));

// Generate next role-specific ID (STU-001, TCH-001, ADM-001)
const getNextRoleId = (users, role) => {
  const prefix = role === 'student' ? 'STU' : role === 'teacher' ? 'TCH' : 'ADM';
  const roleUsers = users.filter(u => u.role === role && typeof u.id === 'string' && u.id.startsWith(prefix));
  if (roleUsers.length === 0) return `${prefix}-001`;
  const numbers = roleUsers.map(u => parseInt(u.id.split('-')[1])).filter(n => !isNaN(n));
  const next = Math.max(...numbers) + 1;
  return `${prefix}-${String(next).padStart(3, '0')}`;
};

// ─────────────────────────────────────────
//  AUTH
// ─────────────────────────────────────────

// LOGIN
app.post('/api/login', (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: "Email and password are required." });
    }
    const db = readDB();
    const user = db.users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password);
    if (user) {
      res.json({ success: true, user });
    } else {
      res.status(401).json({ success: false, message: "Invalid email or password." });
    }
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ success: false, message: "Server error during login." });
  }
});

// ─────────────────────────────────────────
//  USERS
// ─────────────────────────────────────────

// GET ALL USERS
app.get('/api/users', (req, res) => {
  try {
    const db = readDB();
    res.json(db.users);
  } catch (err) {
    console.error('Get users error:', err);
    res.status(500).json({ success: false, message: "Failed to fetch users." });
  }
});

// GET NEXT ID FOR A ROLE
app.get('/api/next-id/:role', (req, res) => {
  try {
    const { role } = req.params;
    if (!['student', 'teacher', 'admin'].includes(role)) {
      return res.status(400).json({ success: false, message: "Invalid role." });
    }
    const db = readDB();
    const nextId = getNextRoleId(db.users, role);
    res.json({ success: true, nextId });
  } catch (err) {
    console.error('Get next ID error:', err);
    res.status(500).json({ success: false, message: "Failed to generate ID." });
  }
});

// ADD USER — with duplicate email check
app.post('/api/add-user', (req, res) => {
  try {
    const { role, email, name, password } = req.body;

    // Validate required fields
    if (!name || !email || !password || !role) {
      return res.status(400).json({ success: false, message: "Name, email, password and role are required." });
    }

    // Validate role
    if (!['student', 'teacher', 'admin'].includes(role)) {
      return res.status(400).json({ success: false, message: "Invalid role specified." });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ success: false, message: "Invalid email format." });
    }

    const db = readDB();

    // CHECK DUPLICATE EMAIL
    const existingUser = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: `This email is already registered as a ${existingUser.role} — ${existingUser.name} (${existingUser.id}).`
      });
    }

    // Generate role-specific ID and save
    const newId = getNextRoleId(db.users, role);
    const newUser = { id: newId, name, email, password, role, ...req.body };

    // Remove duplicate keys from spread (keep clean)
    const cleanUser = { id: newId, name, email, password, role };
    if (role === 'teacher' && req.body.subject) cleanUser.subject = req.body.subject;
    if (role === 'student') {
      if (req.body.groupNo) cleanUser.groupNo = req.body.groupNo;
      if (req.body.year)    cleanUser.year    = req.body.year;
    }

    db.users.push(cleanUser);
    writeDB(db);

    console.log(`✅ New ${role} added: ${name} (${newId})`);
    res.json({ success: true, user: cleanUser });

  } catch (err) {
    console.error('Add user error:', err);
    res.status(500).json({ success: false, message: "Failed to add user." });
  }
});

// UPDATE USER
app.put('/api/users/:id', (req, res) => {
  try {
    const { id } = req.params;
    const db = readDB();
    const index = db.users.findIndex(u => String(u.id) === String(id));

    if (index === -1) {
      return res.status(404).json({ success: false, message: "User not found." });
    }

    // Check if new email is taken by someone else
    if (req.body.email) {
      const emailTaken = db.users.find(u =>
        String(u.id) !== String(id) &&
        u.email.toLowerCase() === req.body.email.toLowerCase()
      );
      if (emailTaken) {
        return res.status(409).json({
          success: false,
          message: `Email already in use by ${emailTaken.name} (${emailTaken.id}).`
        });
      }
    }

    db.users[index] = { ...db.users[index], ...req.body };
    writeDB(db);

    console.log(`✏️ User updated: ${db.users[index].name} (${id})`);
    res.json({ success: true, message: "User updated successfully.", user: db.users[index] });

  } catch (err) {
    console.error('Update user error:', err);
    res.status(500).json({ success: false, message: "Failed to update user." });
  }
});

// DELETE USER
app.delete('/api/users/:id', (req, res) => {
  try {
    const { id } = req.params;
    const db = readDB();
    const userToDelete = db.users.find(u => String(u.id) === String(id));

    if (!userToDelete) {
      return res.status(404).json({ success: false, message: "User not found." });
    }

    db.users = db.users.filter(u => String(u.id) !== String(id));
    writeDB(db);

    console.log(`🗑️ User deleted: ${userToDelete.name} (${id})`);
    res.json({ success: true, message: `User ${userToDelete.name} deleted successfully.` });

  } catch (err) {
    console.error('Delete user error:', err);
    res.status(500).json({ success: false, message: "Failed to delete user." });
  }
});

// ─────────────────────────────────────────
//  ATTENDANCE
// ─────────────────────────────────────────

// SAVE ATTENDANCE
app.post('/api/save-attendance', (req, res) => {
  try {
    const { date, groupNo, subject, records } = req.body;

    if (!date || !groupNo || !subject || !records) {
      return res.status(400).json({ success: false, message: "Date, group, subject and records are required." });
    }

    const db = readDB();

    // Check if attendance already exists for this date + group + subject
    const existing = db.attendance.find(a =>
      a.date === date && a.groupNo === groupNo && a.subject === subject
    );

    if (existing) {
      // Update existing record instead of duplicate
      const index = db.attendance.findIndex(a =>
        a.date === date && a.groupNo === groupNo && a.subject === subject
      );
      db.attendance[index].records = records;
      writeDB(db);
      console.log(`🔄 Attendance updated: ${subject} - Group ${groupNo} - ${date}`);
      return res.json({ success: true, message: "Attendance updated successfully.", updated: true });
    }

    // Save new record
    const newRecord = {
      id: Date.now(),
      date,
      groupNo,
      subject,
      records,
      createdAt: new Date().toISOString(),
    };

    db.attendance.push(newRecord);
    writeDB(db);

    console.log(`📝 Attendance saved: ${subject} - Group ${groupNo} - ${date}`);
    res.json({ success: true, message: "Attendance saved successfully.", updated: false });

  } catch (err) {
    console.error('Save attendance error:', err);
    res.status(500).json({ success: false, message: "Failed to save attendance." });
  }
});

// FIND ATTENDANCE BY DATE + GROUP + SUBJECT
app.get('/api/attendance/find', (req, res) => {
  try {
    const { date, groupNo, subject } = req.query;

    if (!date || !groupNo || !subject) {
      return res.status(400).json({ success: false, message: "Date, groupNo and subject are required." });
    }

    const db = readDB();
    const record = db.attendance.find(a =>
      a.date === date && a.groupNo === groupNo && a.subject === subject
    );

    if (record) {
      res.json({ success: true, record });
    } else {
      res.json({ success: false, message: "No attendance record found for this date and group." });
    }

  } catch (err) {
    console.error('Find attendance error:', err);
    res.status(500).json({ success: false, message: "Failed to find attendance." });
  }
});

// GET ALL ATTENDANCE
app.get('/api/attendance', (req, res) => {
  try {
    const db = readDB();
    res.json(db.attendance);
  } catch (err) {
    console.error('Get attendance error:', err);
    res.status(500).json({ success: false, message: "Failed to fetch attendance." });
  }
});

// UPDATE ATTENDANCE BY ID
app.put('/api/update-attendance/:id', (req, res) => {
  try {
    const { id } = req.params;
    const db = readDB();
    const index = db.attendance.findIndex(a => String(a.id) === String(id));

    if (index === -1) {
      return res.status(404).json({ success: false, message: "Attendance record not found." });
    }

    db.attendance[index].records = req.body.records;
    db.attendance[index].updatedAt = new Date().toISOString();
    writeDB(db);

    console.log(`✏️ Attendance updated: record ID ${id}`);
    res.json({ success: true, message: "Attendance updated successfully." });

  } catch (err) {
    console.error('Update attendance error:', err);
    res.status(500).json({ success: false, message: "Failed to update attendance." });
  }
});

// DELETE ATTENDANCE BY ID
app.delete('/api/attendance/:id', (req, res) => {
  try {
    const { id } = req.params;
    const db = readDB();
    const exists = db.attendance.find(a => String(a.id) === String(id));

    if (!exists) {
      return res.status(404).json({ success: false, message: "Attendance record not found." });
    }

    db.attendance = db.attendance.filter(a => String(a.id) !== String(id));
    writeDB(db);

    console.log(`🗑️ Attendance deleted: record ID ${id}`);
    res.json({ success: true, message: "Attendance record deleted successfully." });

  } catch (err) {
    console.error('Delete attendance error:', err);
    res.status(500).json({ success: false, message: "Failed to delete attendance." });
  }
});

// ─────────────────────────────────────────
//  START SERVER
// ─────────────────────────────────────────
app.listen(5000, () => {
  console.log('');
  console.log('🚀 AttendHub Server running on http://localhost:5000');
  console.log('📦 Database path:', DB_PATH);
  console.log('');
});