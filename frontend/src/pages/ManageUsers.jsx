import React, { useState, useEffect } from 'react';
import axios from 'axios';
import PasswordInput from '../component/PasswordInput';

const ManageUsers = ({ t }) => {
  const theme = t || { pageBg: '#f1f5f9', card: '#fff', border: '#e2e8f0', text: '#1e293b', muted: '#64748b', input: '#f8fafc' };
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [filterRole, setFilterRole] = useState('all');
  const [editingUser, setEditingUser] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [msg, setMsg] = useState('');

  const fetchUsers = async () => {
    const res = await axios.get('http://localhost:5000/api/users');
    setUsers(res.data);
  };

  useEffect(() => { fetchUsers(); }, []);

  const handleDelete = async (id) => {
    await axios.delete(`http://localhost:5000/api/users/${id}`);
    setDeleteConfirm(null);
    setMsg('deleted');
    setTimeout(() => setMsg(''), 3000);
    fetchUsers();
  };

  const handleEditSave = async () => {
    await axios.put(`http://localhost:5000/api/users/${editingUser.id}`, editForm);
    setEditingUser(null);
    setMsg('updated');
    setTimeout(() => setMsg(''), 3000);
    fetchUsers();
  };

  const roleConfig = {
    admin:   { color: '#92400e', bg: '#fef3c7', border: '#fcd34d', icon: '⚙️' },
    teacher: { color: '#1e40af', bg: '#dbeafe', border: '#93c5fd', icon: '📚' },
    student: { color: '#166534', bg: '#dcfce7', border: '#86efac', icon: '🎓' },
  };

  const filtered = users.filter(u => {
    const matchSearch = u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase()) || String(u.id).toLowerCase().includes(search.toLowerCase());
    const matchRole = filterRole === 'all' || u.role === filterRole;
    return matchSearch && matchRole;
  });

  const counts = {
    all: users.length,
    student: users.filter(u => u.role === 'student').length,
    teacher: users.filter(u => u.role === 'teacher').length,
    admin: users.filter(u => u.role === 'admin').length,
  };

  const inputStyle = { width: '100%', padding: '11px 14px', borderRadius: '10px', border: `1.5px solid ${theme.border}`, background: theme.input, color: theme.text, fontSize: '14px', boxSizing: 'border-box', outline: 'none' };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>

      {/* HEADER */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h2 style={{ fontSize: '28px', fontWeight: '800', color: theme.text, margin: 0 }}>Manage Users</h2>
          <p style={{ color: theme.muted, margin: '4px 0 0 0', fontSize: '14px' }}>View, edit and manage all system users</p>
        </div>
        <div style={{ background: 'linear-gradient(135deg, #92400e, #d97706)', padding: '16px 24px', borderRadius: '16px', display: 'flex', alignItems: 'center', gap: '14px', color: '#fff' }}>
          <span style={{ fontSize: '26px' }}>👥</span>
          <div>
            <p style={{ margin: 0, fontSize: '11px', opacity: 0.75, fontWeight: '600', textTransform: 'uppercase' }}>Total Users</p>
            <p style={{ margin: 0, fontSize: '24px', fontWeight: '800' }}>{users.length}</p>
          </div>
        </div>
      </div>

      {/* STAT FILTER CARDS */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px' }}>
        {[
          { key: 'all',     label: 'All Users', icon: '👥', color: theme.text,  border: theme.border },
          { key: 'student', label: 'Students',  icon: '🎓', color: '#16a34a', border: '#bbf7d0' },
          { key: 'teacher', label: 'Teachers',  icon: '📚', color: '#2563eb', border: '#bfdbfe' },
          { key: 'admin',   label: 'Admins',    icon: '⚙️', color: '#d97706', border: '#fcd34d' },
        ].map(s => (
          <div key={s.key} onClick={() => setFilterRole(s.key)}
            style={{ background: filterRole === s.key ? s.border : theme.card, borderRadius: '16px', padding: '20px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', border: `2px solid ${filterRole === s.key ? s.color : s.border}`, cursor: 'pointer', transition: 'all 0.2s' }}>
            <span style={{ fontSize: '24px' }}>{s.icon}</span>
            <span style={{ fontSize: '24px', fontWeight: '800', color: s.color }}>{counts[s.key]}</span>
            <span style={{ fontSize: '11px', fontWeight: '700', color: filterRole === s.key ? s.color : theme.muted, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{s.label}</span>
          </div>
        ))}
      </div>

      {/* TOAST */}
      {msg === 'deleted' && <div style={{ padding: '14px 20px', background: '#fef2f2', border: '1px solid #fecaca', color: '#991b1b', borderRadius: '12px', fontWeight: '700', fontSize: '14px' }}>🗑️ User deleted successfully.</div>}
      {msg === 'updated' && <div style={{ padding: '14px 20px', background: '#f0fdf4', border: '1px solid #bbf7d0', color: '#166534', borderRadius: '12px', fontWeight: '700', fontSize: '14px' }}>✅ User updated successfully.</div>}

      {/* TABLE CARD */}
      <div style={{ background: theme.card, borderRadius: '22px', border: `1px solid ${theme.border}`, boxShadow: '0 2px 8px rgba(0,0,0,0.04)', overflow: 'hidden' }}>

        {/* SEARCH */}
        <div style={{ padding: '20px 28px', borderBottom: `1px solid ${theme.border}`, display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '10px', background: theme.pageBg, borderRadius: '12px', padding: '10px 16px', border: `1px solid ${theme.border}` }}>
            <span style={{ fontSize: '16px', opacity: 0.5 }}>🔍</span>
            <input type="text" placeholder="Search by name, email or ID..." value={search} onChange={(e) => setSearch(e.target.value)}
              style={{ border: 'none', outline: 'none', background: 'transparent', color: theme.text, fontSize: '14px', width: '100%' }} />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '12px', color: theme.muted, fontWeight: '600' }}>Showing</span>
            <span style={{ fontSize: '14px', fontWeight: '800', color: theme.text }}>{filtered.length}</span>
            <span style={{ fontSize: '12px', color: theme.muted, fontWeight: '600' }}>of {users.length}</span>
          </div>
        </div>

        {/* TABLE */}
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: theme.pageBg }}>
              {['#', 'User', 'ID', 'Role', 'Email', 'Details', 'Actions'].map(h => (
                <th key={h} style={{ padding: '14px 20px', fontSize: '11px', fontWeight: '800', color: theme.muted, textTransform: 'uppercase', letterSpacing: '0.06em', textAlign: 'left', borderBottom: `1px solid ${theme.border}` }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr><td colSpan={7} style={{ padding: '60px', textAlign: 'center' }}>
                <p style={{ fontSize: '36px', margin: 0 }}>🔍</p>
                <p style={{ color: theme.muted, fontSize: '15px', marginTop: '10px' }}>No users found matching your search.</p>
              </td></tr>
            ) : filtered.map((u, i) => {
              const rc = roleConfig[u.role] || roleConfig.admin;
              return (
                <tr key={u.id} style={{ borderBottom: `1px solid ${theme.border}` }}
                  onMouseEnter={e => e.currentTarget.style.background = theme.pageBg}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                  <td style={{ padding: '16px 20px' }}>
                    <div style={{ width: '28px', height: '28px', background: theme.pageBg, borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: '700', color: theme.muted }}>{i + 1}</div>
                  </td>
                  <td style={{ padding: '16px 20px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: rc.bg, border: `2px solid ${rc.border}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '800', fontSize: '16px', color: rc.color, flexShrink: 0 }}>{u.name.charAt(0)}</div>
                      <div>
                        <p style={{ margin: 0, fontWeight: '700', color: theme.text, fontSize: '14px' }}>{u.name}</p>
                        <p style={{ margin: 0, fontSize: '11px', color: theme.muted }}>{u.email}</p>
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: '16px 20px' }}>
                    <span style={{ fontFamily: 'monospace', fontSize: '13px', fontWeight: '800', color: rc.color, background: rc.bg, padding: '4px 10px', borderRadius: '8px' }}>{u.id}</span>
                  </td>
                  <td style={{ padding: '16px 20px' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '5px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: '800', background: rc.bg, color: rc.color, border: `1px solid ${rc.border}` }}>
                      {rc.icon} {u.role.toUpperCase()}
                    </span>
                  </td>
                  <td style={{ padding: '16px 20px' }}>
                    <span style={{ fontSize: '13px', color: theme.muted }}>{u.email}</span>
                  </td>
                  <td style={{ padding: '16px 20px' }}>
                    {u.role === 'student' && (
                      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                        <span style={{ background: '#fef3c7', color: '#92400e', padding: '3px 8px', borderRadius: '8px', fontSize: '11px', fontWeight: '700' }}>📦 {u.groupNo}</span>
                        <span style={{ background: theme.pageBg, color: theme.muted, padding: '3px 8px', borderRadius: '8px', fontSize: '11px', fontWeight: '700' }}>📅 {u.year}</span>
                      </div>
                    )}
                    {u.role === 'teacher' && <span style={{ background: '#dbeafe', color: '#1e40af', padding: '3px 10px', borderRadius: '8px', fontSize: '11px', fontWeight: '700' }}>📚 {u.subject}</span>}
                    {u.role === 'admin' && <span style={{ background: '#f0fdf4', color: '#16a34a', padding: '3px 10px', borderRadius: '8px', fontSize: '11px', fontWeight: '700' }}>✅ Full Access</span>}
                  </td>
                  <td style={{ padding: '16px 20px' }}>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button onClick={() => { setEditingUser(u); setEditForm({ name: u.name, email: u.email, password: u.password, subject: u.subject, groupNo: u.groupNo, year: u.year }); }}
                        style={{ padding: '8px 16px', background: '#dbeafe', color: '#1e40af', border: '1px solid #93c5fd', borderRadius: '10px', fontWeight: '700', cursor: 'pointer', fontSize: '12px' }}>✏️ Edit</button>
                      <button onClick={() => setDeleteConfirm(u)}
                        style={{ padding: '8px 16px', background: '#fee2e2', color: '#991b1b', border: '1px solid #fca5a5', borderRadius: '10px', fontWeight: '700', cursor: 'pointer', fontSize: '12px' }}>🗑️ Delete</button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* EDIT MODAL */}
      {editingUser && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, backdropFilter: 'blur(4px)' }}>
          <div style={{ background: theme.card, borderRadius: '24px', padding: '36px', width: '100%', maxWidth: '500px', border: `1px solid ${theme.border}`, boxShadow: '0 25px 50px rgba(0,0,0,0.3)' }}>

            {/* MODAL HEADER */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '28px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: roleConfig[editingUser.role]?.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '22px' }}>{roleConfig[editingUser.role]?.icon}</div>
                <div>
                  <h3 style={{ fontSize: '18px', fontWeight: '800', color: theme.text, margin: 0 }}>Edit User</h3>
                  <p style={{ fontSize: '12px', color: theme.muted, margin: 0, fontFamily: 'monospace' }}>{editingUser.id}</p>
                </div>
              </div>
              <button onClick={() => setEditingUser(null)} style={{ background: theme.pageBg, border: `1px solid ${theme.border}`, color: theme.muted, borderRadius: '10px', padding: '8px 14px', cursor: 'pointer', fontSize: '16px', fontWeight: '700' }}>✕</button>
            </div>

            {/* MODAL FIELDS */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '11px', fontWeight: '700', color: theme.muted, marginBottom: '7px', textTransform: 'uppercase', letterSpacing: '0.06em' }}>👤 Full Name</label>
                <input type="text" placeholder="Full name" style={inputStyle} value={editForm.name || ''} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '11px', fontWeight: '700', color: theme.muted, marginBottom: '7px', textTransform: 'uppercase', letterSpacing: '0.06em' }}>📧 Email</label>
                <input type="email" placeholder="Email address" style={inputStyle} value={editForm.email || ''} onChange={(e) => setEditForm({ ...editForm, email: e.target.value })} />
              </div>

              {/* PASSWORD WITH EYE */}
              <div>
                <label style={{ display: 'block', fontSize: '11px', fontWeight: '700', color: theme.muted, marginBottom: '7px', textTransform: 'uppercase', letterSpacing: '0.06em' }}>🔒 Password</label>
                <PasswordInput
                  value={editForm.password || ''}
                  onChange={(e) => setEditForm({ ...editForm, password: e.target.value })}
                  placeholder="New password"
                  theme={theme}
                />
              </div>

              {editingUser.role === 'teacher' && (
                <div>
                  <label style={{ display: 'block', fontSize: '11px', fontWeight: '700', color: theme.muted, marginBottom: '7px', textTransform: 'uppercase' }}>📚 Subject</label>
                  <input type="text" style={inputStyle} value={editForm.subject || ''} onChange={(e) => setEditForm({ ...editForm, subject: e.target.value })} />
                </div>
              )}
              {editingUser.role === 'student' && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', fontWeight: '700', color: theme.muted, marginBottom: '7px', textTransform: 'uppercase' }}>🏢 Group</label>
                    <input type="text" style={inputStyle} value={editForm.groupNo || ''} onChange={(e) => setEditForm({ ...editForm, groupNo: e.target.value })} />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', fontWeight: '700', color: theme.muted, marginBottom: '7px', textTransform: 'uppercase' }}>📅 Year</label>
                    <input type="text" style={inputStyle} value={editForm.year || ''} onChange={(e) => setEditForm({ ...editForm, year: e.target.value })} />
                  </div>
                </div>
              )}

              <div style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
                <button onClick={() => setEditingUser(null)} style={{ flex: 1, padding: '13px', background: theme.pageBg, color: theme.muted, border: `1px solid ${theme.border}`, borderRadius: '12px', fontWeight: '700', cursor: 'pointer', fontSize: '14px' }}>Cancel</button>
                <button onClick={handleEditSave} style={{ flex: 2, padding: '13px', background: 'linear-gradient(135deg, #92400e, #d97706)', color: '#fff', border: 'none', borderRadius: '12px', fontWeight: '800', cursor: 'pointer', fontSize: '14px' }}>💾 Save Changes</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* DELETE MODAL */}
      {deleteConfirm && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, backdropFilter: 'blur(4px)' }}>
          <div style={{ background: theme.card, borderRadius: '24px', padding: '36px', width: '100%', maxWidth: '420px', border: `1px solid ${theme.border}`, textAlign: 'center', boxShadow: '0 25px 50px rgba(0,0,0,0.3)' }}>
            <div style={{ width: '64px', height: '64px', background: '#fee2e2', borderRadius: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '28px', margin: '0 auto 20px auto' }}>🗑️</div>
            <h3 style={{ fontSize: '20px', fontWeight: '800', color: theme.text, margin: '0 0 8px 0' }}>Delete User?</h3>
            <p style={{ color: theme.muted, fontSize: '14px', margin: '0 0 6px 0' }}>You are about to permanently delete:</p>
            <p style={{ color: theme.text, fontWeight: '800', fontSize: '16px', margin: '0 0 6px 0' }}>{deleteConfirm.name}</p>
            <span style={{ fontFamily: 'monospace', fontSize: '12px', color: roleConfig[deleteConfirm.role]?.color, background: roleConfig[deleteConfirm.role]?.bg, padding: '3px 10px', borderRadius: '8px' }}>{deleteConfirm.id}</span>
            <p style={{ color: '#dc2626', fontSize: '13px', margin: '16px 0 24px 0', fontWeight: '600' }}>⚠️ This action cannot be undone.</p>
            <div style={{ display: 'flex', gap: '12px' }}>
              <button onClick={() => setDeleteConfirm(null)} style={{ flex: 1, padding: '13px', background: theme.pageBg, color: theme.muted, border: `1px solid ${theme.border}`, borderRadius: '12px', fontWeight: '700', cursor: 'pointer', fontSize: '14px' }}>Cancel</button>
              <button onClick={() => handleDelete(deleteConfirm.id)} style={{ flex: 1, padding: '13px', background: 'linear-gradient(135deg, #dc2626, #ef4444)', color: '#fff', border: 'none', borderRadius: '12px', fontWeight: '800', cursor: 'pointer', fontSize: '14px' }}>🗑️ Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageUsers;