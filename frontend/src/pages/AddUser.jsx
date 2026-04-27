import React, { useState, useEffect } from 'react';
import axios from 'axios';
import PasswordInput from '../component/PasswordInput';

const AddUser = ({ t }) => {
  const theme = t || { pageBg: '#f1f5f9', card: '#fff', border: '#e2e8f0', text: '#1e293b', muted: '#64748b', input: '#f8fafc' };
  const [role, setRole] = useState('student');
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const [extraData, setExtraData] = useState({});
  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const [nextId, setNextId] = useState('STU-001');
  const [allNextIds, setAllNextIds] = useState({ student: 'STU-001', teacher: 'TCH-001', admin: 'ADM-001' });
  const [totalUsers, setTotalUsers] = useState(0);
  const [emailStatus, setEmailStatus] = useState('idle'); // 'idle' | 'checking' | 'taken' | 'available'
  const [emailMsg, setEmailMsg] = useState('');
  const [allUsers, setAllUsers] = useState([]);
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);

  const fetchIds = async () => {
    try {
      const [stuRes, tchRes, admRes, usersRes] = await Promise.all([
        axios.get('http://localhost:5000/api/next-id/student'),
        axios.get('http://localhost:5000/api/next-id/teacher'),
        axios.get('http://localhost:5000/api/next-id/admin'),
        axios.get('http://localhost:5000/api/users'),
      ]);
      const ids = { student: stuRes.data.nextId, teacher: tchRes.data.nextId, admin: admRes.data.nextId };
      setAllNextIds(ids);
      setNextId(ids[role]);
      setTotalUsers(usersRes.data.length);
      setAllUsers(usersRes.data);
    } catch (err) { console.error('Error fetching IDs'); }
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        setMsg('invalid_photo');
        setTimeout(() => setMsg(''), 3000);
        return;
      }
      // Validate file size (5MB max)
      if (file.size > 5 * 1024 * 1024) {
        setMsg('photo_too_large');
        setTimeout(() => setMsg(''), 3000);
        return;
      }
      setPhotoFile(file);
      // Create preview
      const reader = new FileReader();
      reader.onload = (event) => {
        setPhotoPreview(event.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const clearPhoto = () => {
    setPhotoFile(null);
    setPhotoPreview(null);
  };

  useEffect(() => { fetchIds(); }, []);
  useEffect(() => { setNextId(allNextIds[role]); }, [role, allNextIds]);

  // LIVE EMAIL VALIDATION
  useEffect(() => {
    const email = formData.email.trim();

    if (!email) {
      setEmailStatus('idle');
      setEmailMsg('');
      return;
    }

    // Basic format check
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setEmailStatus('invalid');
      setEmailMsg('Please enter a valid email address.');
      return;
    }

    // Duplicate check against loaded users
    setEmailStatus('checking');
    const timer = setTimeout(() => {
      const existing = allUsers.find(u => u.email.toLowerCase() === email.toLowerCase());
      if (existing) {
        setEmailStatus('taken');
        setEmailMsg(`Already registered as ${existing.role} — ${existing.name} (${existing.id})`);
      } else {
        setEmailStatus('available');
        setEmailMsg('Email is available!');
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [formData.email, allUsers]);

  const roleConfig = {
    student: { icon: '🎓', color: '#166534', bg: '#dcfce7', border: '#86efac', prefix: 'STU', prefixColor: '#16a34a' },
    teacher: { icon: '📚', color: '#1e40af', bg: '#dbeafe', border: '#93c5fd', prefix: 'TCH', prefixColor: '#2563eb' },
    admin:   { icon: '⚙️', color: '#92400e', bg: '#fef3c7', border: '#fcd34d', prefix: 'ADM', prefixColor: '#d97706' },
  };
  const rc = roleConfig[role];

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Block submit if email is taken or invalid
    if (emailStatus === 'taken') {
      setMsg('duplicate');
      setTimeout(() => setMsg(''), 4000);
      return;
    }
    if (emailStatus === 'invalid') {
      setMsg('invalid_email');
      setTimeout(() => setMsg(''), 4000);
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem('authToken');
      const formDataToSubmit = new FormData();
      
      // Add form fields
      formDataToSubmit.append('name', formData.name);
      formDataToSubmit.append('email', formData.email);
      formDataToSubmit.append('password', formData.password);
      formDataToSubmit.append('role', role);
      
      // Add extra data
      Object.keys(extraData).forEach(key => {
        formDataToSubmit.append(key, extraData[key]);
      });
      
      // Add photo if selected
      if (photoFile) {
        formDataToSubmit.append('photo', photoFile);
      }

      const config = {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        }
      };

      await axios.post('http://localhost:5000/api/add-user', formDataToSubmit, config);
      setMsg("success");
      setFormData({ name: '', email: '', password: '' });
      setExtraData({});
      setPhotoFile(null);
      setPhotoPreview(null);
      setEmailStatus('idle');
      setEmailMsg('');
      await fetchIds();
    } catch (err) {
      if (err.response?.status === 409) {
        setMsg('duplicate');
      } else {
        setMsg("error");
      }
    } finally {
      setLoading(false);
      setTimeout(() => setMsg(''), 5000);
    }
  };

  const getEmailBorderColor = () => {
    if (emailStatus === 'taken' || emailStatus === 'invalid') return '#ef4444';
    if (emailStatus === 'available') return '#22c55e';
    if (emailStatus === 'checking') return '#f59e0b';
    return theme.border;
  };

  const inputStyle = {
    width: '100%', padding: '13px 16px', borderRadius: '12px',
    border: `1.5px solid ${theme.border}`, background: theme.input,
    color: theme.text, fontSize: '14px', boxSizing: 'border-box',
    outline: 'none', fontFamily: 'inherit',
  };

  const labelStyle = {
    display: 'block', fontSize: '11px', fontWeight: '700',
    color: theme.muted, marginBottom: '7px',
    textTransform: 'uppercase', letterSpacing: '0.06em',
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>

      {/* HEADER */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h2 style={{ fontSize: '28px', fontWeight: '800', color: theme.text, margin: 0 }}>Add New User</h2>
          <p style={{ color: theme.muted, margin: '4px 0 0 0', fontSize: '14px' }}>Register a new student, teacher, or admin to AttendHub</p>
        </div>
        <div style={{ background: 'linear-gradient(135deg, #92400e, #d97706)', padding: '16px 24px', borderRadius: '16px', display: 'flex', alignItems: 'center', gap: '14px', color: '#fff' }}>
          <span style={{ fontSize: '26px' }}>{rc.icon}</span>
          <div>
            <p style={{ margin: 0, fontSize: '11px', opacity: 0.75, fontWeight: '600', textTransform: 'uppercase' }}>Registering As</p>
            <p style={{ margin: 0, fontSize: '18px', fontWeight: '800' }}>{role.charAt(0).toUpperCase() + role.slice(1)}</p>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: '24px', alignItems: 'start' }}>

        {/* FORM CARD */}
        <div style={{ background: theme.card, borderRadius: '22px', padding: '32px', border: `1px solid ${theme.border}`, boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>

          {/* MESSAGES */}
          {msg === 'success' && (
            <div style={{ padding: '14px 18px', background: '#f0fdf4', border: '1px solid #bbf7d0', color: '#166534', borderRadius: '12px', marginBottom: '24px', fontWeight: '700', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '10px' }}>
              ✅ User registered successfully!
            </div>
          )}
          {msg === 'duplicate' && (
            <div style={{ padding: '14px 18px', background: '#fef2f2', border: '1px solid #fecaca', color: '#991b1b', borderRadius: '12px', marginBottom: '24px', fontWeight: '700', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '10px' }}>
              🚫 This email is already registered! Please use a different email.
            </div>
          )}
          {msg === 'invalid_email' && (
            <div style={{ padding: '14px 18px', background: '#fff7ed', border: '1px solid #fed7aa', color: '#c2410c', borderRadius: '12px', marginBottom: '24px', fontWeight: '700', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '10px' }}>
              ⚠️ Please enter a valid email address before submitting.
            </div>
          )}
          {msg === 'error' && (
            <div style={{ padding: '14px 18px', background: '#fef2f2', border: '1px solid #fecaca', color: '#991b1b', borderRadius: '12px', marginBottom: '24px', fontWeight: '700', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '10px' }}>
              ❌ Error registering user. Please try again.
            </div>
          )}
          {msg === 'invalid_photo' && (
            <div style={{ padding: '14px 18px', background: '#fff7ed', border: '1px solid #fed7aa', color: '#c2410c', borderRadius: '12px', marginBottom: '24px', fontWeight: '700', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '10px' }}>
              ⚠️ Please select a valid image file (PNG, JPG, GIF).
            </div>
          )}
          {msg === 'photo_too_large' && (
            <div style={{ padding: '14px 18px', background: '#fff7ed', border: '1px solid #fed7aa', color: '#c2410c', borderRadius: '12px', marginBottom: '24px', fontWeight: '700', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '10px' }}>
              ⚠️ Photo file is too large. Please keep it under 5MB.
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

            {/* ROLE SELECTOR */}
            <div>
              <label style={labelStyle}>👤 Select Role</label>
              <div style={{ display: 'flex', gap: '12px' }}>
                {['student', 'teacher', 'admin'].map(r => {
                  const cfg = roleConfig[r];
                  return (
                    <div key={r} onClick={() => { setRole(r); setExtraData({}); }}
                      style={{ flex: 1, padding: '14px', borderRadius: '14px', cursor: 'pointer', textAlign: 'center', border: `2px solid ${role === r ? cfg.border : theme.border}`, background: role === r ? cfg.bg : theme.input, transition: 'all 0.2s' }}>
                      <div style={{ fontSize: '22px', marginBottom: '4px' }}>{cfg.icon}</div>
                      <div style={{ fontSize: '13px', fontWeight: '800', color: role === r ? cfg.color : theme.muted }}>{r.charAt(0).toUpperCase() + r.slice(1)}</div>
                      <div style={{ fontSize: '11px', fontWeight: '700', color: role === r ? cfg.prefixColor : theme.muted, marginTop: '4px', fontFamily: 'monospace' }}>{allNextIds[r] || `${cfg.prefix}-001`}</div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* ID PREVIEW */}
            <div style={{ padding: '16px 20px', background: theme.pageBg, borderRadius: '14px', border: `2px dashed ${rc.border}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <p style={{ ...labelStyle, margin: '0 0 6px 0' }}>🔑 Auto-Generated ID for this {role}</p>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span style={{ fontSize: '28px', fontWeight: '800', color: rc.prefixColor, fontFamily: 'monospace' }}>{nextId}</span>
                  <span style={{ padding: '3px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: '800', background: rc.bg, color: rc.color }}>{rc.prefix}</span>
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <p style={{ ...labelStyle, margin: '0 0 6px 0' }}>Total {role}s</p>
                <p style={{ fontSize: '24px', fontWeight: '800', color: theme.text, margin: 0 }}>
                  {parseInt((allNextIds[role] || `${rc.prefix}-001`).split('-')[1]) - 1}
                </p>
              </div>
            </div>

            {/* NAME & EMAIL */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div>
                <label style={labelStyle}>👤 Full Name</label>
                <input
                  type="text"
                  placeholder="John Doe"
                  style={inputStyle}
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>

              {/* EMAIL WITH LIVE VALIDATION */}
              <div>
                <label style={labelStyle}>📧 Email Address</label>
                <div style={{ position: 'relative' }}>
                  <input
                    type="email"
                    placeholder="john@attendhub.com"
                    style={{
                      ...inputStyle,
                      paddingRight: '44px',
                      border: `1.5px solid ${getEmailBorderColor()}`,
                      transition: 'border-color 0.2s',
                    }}
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    required
                  />
                  {/* STATUS ICON */}
                  <div style={{ position: 'absolute', right: '14px', top: '50%', transform: 'translateY(-50%)', fontSize: '16px', lineHeight: 1 }}>
                    {emailStatus === 'checking'  && <span style={{ animation: 'spin 1s linear infinite', display: 'inline-block' }}>⏳</span>}
                    {emailStatus === 'available' && <span>✅</span>}
                    {emailStatus === 'taken'     && <span>🚫</span>}
                    {emailStatus === 'invalid'   && <span>⚠️</span>}
                  </div>
                </div>

                {/* EMAIL STATUS MESSAGE */}
                {emailMsg && (
                  <div style={{
                    marginTop: '7px',
                    padding: '8px 12px',
                    borderRadius: '8px',
                    fontSize: '12px',
                    fontWeight: '600',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    background:
                      emailStatus === 'available' ? '#f0fdf4' :
                      emailStatus === 'taken'     ? '#fef2f2' :
                      emailStatus === 'invalid'   ? '#fff7ed' :
                      theme.pageBg,
                    color:
                      emailStatus === 'available' ? '#16a34a' :
                      emailStatus === 'taken'     ? '#dc2626' :
                      emailStatus === 'invalid'   ? '#c2410c' :
                      theme.muted,
                    border: `1px solid ${
                      emailStatus === 'available' ? '#bbf7d0' :
                      emailStatus === 'taken'     ? '#fecaca' :
                      emailStatus === 'invalid'   ? '#fed7aa' :
                      theme.border
                    }`,
                  }}>
                    {emailMsg}
                  </div>
                )}
              </div>
            </div>

            {/* PASSWORD */}
            <div>
              <label style={labelStyle}>🔒 Password</label>
              <PasswordInput
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                placeholder="Enter secure password"
                theme={theme}
              />
            </div>

            {/* PHOTO UPLOAD */}
            <div>
              <label style={labelStyle}>📸 Profile Photo (Optional)</label>
              <div style={{ display: 'grid', gridTemplateColumns: photoPreview ? '1fr 1fr' : '1fr', gap: '16px' }}>
                <div style={{
                  padding: '32px 24px',
                  background: theme.pageBg,
                  border: `2px dashed ${theme.border}`,
                  borderRadius: '14px',
                  textAlign: 'center',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                }}>
                  <input
                    type="file"
                    id="photo-input"
                    accept="image/*"
                    onChange={handlePhotoChange}
                    style={{ display: 'none' }}
                  />
                  <label htmlFor="photo-input" style={{ cursor: 'pointer', display: 'block' }}>
                    <div style={{ fontSize: '32px', marginBottom: '8px' }}>📷</div>
                    <p style={{ fontSize: '14px', fontWeight: '700', color: theme.text, margin: '0 0 4px 0' }}>
                      {photoFile ? 'Change Photo' : 'Click to Upload'}
                    </p>
                    <p style={{ fontSize: '12px', color: theme.muted, margin: 0 }}>
                      or drag and drop (PNG, JPG, GIF up to 5MB)
                    </p>
                  </label>
                </div>

                {/* PHOTO PREVIEW */}
                {photoPreview && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <div style={{
                      width: '100%',
                      height: '180px',
                      borderRadius: '14px',
                      overflow: 'hidden',
                      border: `2px solid ${theme.border}`,
                      background: theme.pageBg,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}>
                      <img src={photoPreview} alt="Preview" style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover'
                      }} />
                    </div>
                    <button
                      type="button"
                      onClick={clearPhoto}
                      style={{
                        padding: '10px',
                        background: '#ef4444',
                        color: '#fff',
                        border: 'none',
                        borderRadius: '8px',
                        fontWeight: '600',
                        cursor: 'pointer',
                        fontSize: '13px'
                      }}
                    >
                      🗑️ Remove Photo
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* TEACHER FIELDS */}
            {role === 'teacher' && (
              <div style={{ padding: '20px', background: theme.pageBg, borderRadius: '14px', border: `1px solid #93c5fd` }}>
                <p style={{ fontSize: '12px', fontWeight: '800', color: '#1e40af', textTransform: 'uppercase', letterSpacing: '0.06em', margin: '0 0 14px 0' }}>📚 Teacher Details</p>
                <label style={labelStyle}>Subject</label>
                <input type="text" placeholder="e.g. Node.js Backend" style={inputStyle} onChange={(e) => setExtraData({ subject: e.target.value })} required />
              </div>
            )}

            {/* STUDENT FIELDS */}
            {role === 'student' && (
              <div style={{ padding: '20px', background: theme.pageBg, borderRadius: '14px', border: `1px solid #86efac` }}>
                <p style={{ fontSize: '12px', fontWeight: '800', color: '#166534', textTransform: 'uppercase', letterSpacing: '0.06em', margin: '0 0 14px 0' }}>🎓 Student Details</p>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                  <div>
                    <label style={labelStyle}>Group No</label>
                    <input type="text" placeholder="e.g. G1" style={inputStyle} onChange={(e) => setExtraData({ ...extraData, groupNo: e.target.value })} required />
                  </div>
                  <div>
                    <label style={labelStyle}>Batch Year</label>
                    <input type="text" placeholder="e.g. 2026" style={inputStyle} onChange={(e) => setExtraData({ ...extraData, year: e.target.value })} required />
                  </div>
                </div>
              </div>
            )}

            {/* SUBMIT */}
            <button
              type="submit"
              disabled={loading || emailStatus === 'taken' || emailStatus === 'invalid' || emailStatus === 'checking'}
              style={{
                width: '100%', padding: '15px',
                background: (loading || emailStatus === 'taken' || emailStatus === 'invalid' || emailStatus === 'checking')
                  ? theme.border
                  : 'linear-gradient(135deg, #92400e, #d97706)',
                color: (loading || emailStatus === 'taken' || emailStatus === 'invalid' || emailStatus === 'checking')
                  ? theme.muted : '#fff',
                border: 'none', borderRadius: '14px', fontSize: '16px',
                fontWeight: '800',
                cursor: (loading || emailStatus === 'taken' || emailStatus === 'invalid' || emailStatus === 'checking')
                  ? 'not-allowed' : 'pointer',
                transition: 'all 0.2s',
              }}
            >
              {loading ? '⏳ Registering...' :
               emailStatus === 'taken' ? '🚫 Email Already Taken' :
               emailStatus === 'invalid' ? '⚠️ Invalid Email' :
               emailStatus === 'checking' ? '🔍 Checking Email...' :
               `➕ Register ${role.charAt(0).toUpperCase() + role.slice(1)} as ${nextId}`}
            </button>

          </form>
        </div>

        {/* RIGHT PANEL */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

          {/* ID System */}
          <div style={{ background: theme.card, borderRadius: '20px', padding: '24px', border: `1px solid ${theme.border}` }}>
            <p style={{ fontSize: '12px', fontWeight: '800', color: theme.muted, textTransform: 'uppercase', letterSpacing: '0.06em', margin: '0 0 16px 0' }}>🔑 ID System Overview</p>
            {[
              { role: 'Student', prefix: 'STU', next: allNextIds.student, color: '#16a34a', bg: '#dcfce7' },
              { role: 'Teacher', prefix: 'TCH', next: allNextIds.teacher, color: '#2563eb', bg: '#dbeafe' },
              { role: 'Admin',   prefix: 'ADM', next: allNextIds.admin,   color: '#d97706', bg: '#fef3c7' },
            ].map(item => (
              <div key={item.role} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 14px', background: theme.pageBg, borderRadius: '12px', marginBottom: '10px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span style={{ padding: '3px 10px', borderRadius: '8px', fontSize: '11px', fontWeight: '800', background: item.bg, color: item.color, fontFamily: 'monospace' }}>{item.prefix}</span>
                  <span style={{ fontSize: '13px', color: theme.text, fontWeight: '600' }}>{item.role}</span>
                </div>
                <span style={{ fontSize: '14px', fontWeight: '800', color: item.color, fontFamily: 'monospace' }}>{item.next}</span>
              </div>
            ))}
          </div>

          {/* Role Permissions */}
          <div style={{ background: theme.card, borderRadius: '20px', padding: '24px', border: `2px solid ${rc.border}` }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
              <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: rc.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px' }}>{rc.icon}</div>
              <div>
                <p style={{ fontSize: '11px', fontWeight: '700', color: theme.muted, textTransform: 'uppercase', margin: 0 }}>Permissions</p>
                <p style={{ fontSize: '16px', fontWeight: '800', color: rc.color, margin: 0 }}>{role.charAt(0).toUpperCase() + role.slice(1)}</p>
              </div>
            </div>
            {(role === 'student' ? [
              ['Access', 'Attendance & Profile'],
              ['Group', 'Assigned at setup'],
              ['Reports', 'Personal only'],
            ] : role === 'teacher' ? [
              ['Access', 'Mark & view records'],
              ['Subject', 'Assigned at setup'],
              ['Reports', 'Group logs'],
            ] : [
              ['Access', 'Full system control'],
              ['Manage', 'All users & data'],
              ['Reports', 'System-wide'],
            ]).map(([k, v]) => (
              <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: `1px solid ${theme.border}` }}>
                <span style={{ fontSize: '12px', color: theme.muted, fontWeight: '600' }}>{k}</span>
                <span style={{ fontSize: '12px', color: theme.text, fontWeight: '700' }}>{v}</span>
              </div>
            ))}
          </div>

          {/* Validation Status Card */}
          <div style={{ background: theme.card, borderRadius: '20px', padding: '24px', border: `1px solid ${theme.border}` }}>
            <p style={{ fontSize: '12px', fontWeight: '800', color: theme.muted, textTransform: 'uppercase', letterSpacing: '0.06em', margin: '0 0 14px 0' }}>📋 Form Validation</p>
            {[
              { label: 'Email Format', status: emailStatus === 'invalid' ? 'fail' : emailStatus === 'idle' ? 'idle' : 'pass' },
              { label: 'Email Unique', status: emailStatus === 'taken' ? 'fail' : emailStatus === 'available' ? 'pass' : 'idle' },
              { label: 'Duplicate Check', status: emailStatus === 'checking' ? 'checking' : emailStatus === 'taken' ? 'fail' : emailStatus === 'available' ? 'pass' : 'idle' },
            ].map(({ label, status }) => (
              <div key={label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '9px 0', borderBottom: `1px solid ${theme.border}` }}>
                <span style={{ fontSize: '12px', color: theme.muted, fontWeight: '600' }}>{label}</span>
                <span style={{
                  fontSize: '11px', fontWeight: '800', padding: '2px 10px', borderRadius: '20px',
                  background: status === 'pass' ? '#dcfce7' : status === 'fail' ? '#fee2e2' : status === 'checking' ? '#fef3c7' : theme.pageBg,
                  color: status === 'pass' ? '#16a34a' : status === 'fail' ? '#dc2626' : status === 'checking' ? '#d97706' : theme.muted,
                }}>
                  {status === 'pass' ? '✅ Pass' : status === 'fail' ? '❌ Fail' : status === 'checking' ? '🔍 Checking' : '— Pending'}
                </span>
              </div>
            ))}
          </div>

          {/* Tips */}
          <div style={{ background: theme.card, borderRadius: '20px', padding: '24px', border: `1px solid ${theme.border}` }}>
            <p style={{ fontSize: '12px', fontWeight: '800', color: theme.muted, textTransform: 'uppercase', letterSpacing: '0.06em', margin: '0 0 12px 0' }}>💡 Tips</p>
            {['🔒 Use strong passwords', '📧 Email must be unique', '🏢 Groups: G1, G2...', '🔑 IDs auto-assigned by role'].map((tip, i) => (
              <p key={i} style={{ fontSize: '13px', color: theme.muted, margin: '0 0 8px 0', lineHeight: '1.5' }}>{tip}</p>
            ))}
          </div>
        </div>
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
};

export default AddUser;
