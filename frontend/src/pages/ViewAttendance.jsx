import React, { useState, useEffect } from 'react';
import axios from 'axios';

const ViewAttendance = ({ user, t }) => {
  const theme = t || { pageBg: '#f1f5f9', card: '#fff', border: '#e2e8f0', text: '#1e293b', muted: '#64748b', input: '#f8fafc' };
  const [groups, setGroups] = useState([]);
  const [selectedGroup, setSelectedGroup] = useState('');
  const [selectedDate, setSelectedDate] = useState('');
  const [editingLog, setEditingLog] = useState(null);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const fetchInitialData = async () => {
      const res = await axios.get('http://localhost:5000/api/users');
      const studentGroups = [...new Set(res.data.filter(u => u.role === 'student').map(s => s.groupNo))];
      setGroups(studentGroups);
    };
    fetchInitialData();
  }, []);

  const handleSearch = async () => {
    if (!selectedGroup || !selectedDate) { alert("Please select both Group and Date"); return; }
    try {
      const res = await axios.get(`http://localhost:5000/api/attendance/find`, {
        params: { date: selectedDate, groupNo: selectedGroup, subject: user.subject }
      });
      if (res.data.success) { setEditingLog(res.data.record); setError(''); setSaved(false); }
      else { setEditingLog(null); setError("No records found for this Date and Group."); }
    } catch (err) { setError("Server error while searching."); }
  };

  const handleSave = async () => {
    try {
      await axios.put(`http://localhost:5000/api/update-attendance/${editingLog.id}`, { records: editingLog.records });
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) { alert("Failed to save changes."); }
  };

  const presentCount = editingLog ? editingLog.records.filter(r => r.status === 'Present').length : 0;
  const absentCount = editingLog ? editingLog.records.length - presentCount : 0;
  const attendanceRate = editingLog && editingLog.records.length > 0 ? ((presentCount / editingLog.records.length) * 100).toFixed(0) : 0;

  const selectStyle = { padding: '11px 16px', borderRadius: '12px', border: `1px solid ${theme.border}`, fontSize: '14px', color: theme.text, background: theme.input, minWidth: '180px', outline: 'none' };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>

      {/* HEADER */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h2 style={{ fontSize: '28px', fontWeight: '800', color: theme.text, margin: 0 }}>Attendance Records</h2>
          <p style={{ color: theme.muted, margin: '4px 0 0 0', fontSize: '14px' }}>Search, view and edit attendance logs for your class</p>
        </div>
        <div style={{ background: 'linear-gradient(135deg, #92400e, #d97706)', padding: '16px 24px', borderRadius: '16px', display: 'flex', alignItems: 'center', gap: '14px', color: '#fff' }}>
          <span style={{ fontSize: '26px' }}>🗂️</span>
          <div>
            <p style={{ margin: 0, fontSize: '11px', opacity: 0.75, fontWeight: '600', textTransform: 'uppercase' }}>Subject</p>
            <p style={{ margin: 0, fontSize: '18px', fontWeight: '800' }}>{user.subject}</p>
          </div>
        </div>
      </div>

      {/* SEARCH CARD */}
      <div style={{ background: theme.card, borderRadius: '20px', padding: '28px', border: `1px solid ${theme.border}` }}>
        <h3 style={{ fontSize: '16px', fontWeight: '800', color: theme.text, margin: '0 0 4px 0' }}>🔍 Find Attendance Record</h3>
        <p style={{ fontSize: '13px', color: theme.muted, margin: '0 0 20px 0' }}>Select a group and date to retrieve the attendance log</p>
        <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap', alignItems: 'flex-end' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label style={{ fontSize: '12px', fontWeight: '700', color: theme.muted, textTransform: 'uppercase' }}>📋 Group</label>
            <select style={selectStyle} value={selectedGroup} onChange={(e) => { setSelectedGroup(e.target.value); setEditingLog(null); setError(''); }}>
              <option value="">-- Choose Group --</option>
              {groups.map(g => <option key={g} value={g}>{g}</option>)}
            </select>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label style={{ fontSize: '12px', fontWeight: '700', color: theme.muted, textTransform: 'uppercase' }}>📅 Date</label>
            <input type="date" style={selectStyle} value={selectedDate} onChange={(e) => { setSelectedDate(e.target.value); setEditingLog(null); setError(''); }} />
          </div>
          <button onClick={handleSearch} style={{ padding: '11px 28px', background: 'linear-gradient(135deg, #92400e, #d97706)', color: '#fff', border: 'none', borderRadius: '12px', fontWeight: '800', cursor: 'pointer', fontSize: '14px' }}>
            🔍 Find Records
          </button>
        </div>
      </div>

      {error && <div style={{ background: '#fef2f2', border: '1px solid #fecaca', color: '#991b1b', padding: '14px 20px', borderRadius: '12px', display: 'flex', gap: '10px', fontWeight: '600', fontSize: '14px' }}>⚠️ {error}</div>}
      {saved && <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', color: '#166534', padding: '14px 20px', borderRadius: '12px', display: 'flex', gap: '10px', fontWeight: '600', fontSize: '14px' }}>✅ Attendance updated successfully!</div>}

      {/* RESULTS */}
      {editingLog && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* STATS */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px' }}>
            {[
              { num: editingLog.records.length, lbl: 'Total Students', color: theme.text, border: theme.border },
              { num: presentCount, lbl: 'Present', color: '#16a34a', border: '#bbf7d0' },
              { num: absentCount, lbl: 'Absent', color: '#dc2626', border: '#fecaca' },
              { num: `${attendanceRate}%`, lbl: 'Attendance Rate', color: '#2563eb', border: '#bfdbfe' },
            ].map((s, i) => (
              <div key={i} style={{ background: theme.card, borderRadius: '16px', padding: '20px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px', border: `2px solid ${s.border}` }}>
                <span style={{ fontSize: '28px', fontWeight: '800', color: s.color }}>{s.num}</span>
                <span style={{ fontSize: '11px', fontWeight: '700', color: theme.muted, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{s.lbl}</span>
              </div>
            ))}
          </div>

          {/* TABLE CARD */}
          <div style={{ background: theme.card, borderRadius: '20px', overflow: 'hidden', border: `1px solid ${theme.border}` }}>
            <div style={{ padding: '24px 28px', borderBottom: `1px solid ${theme.border}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
              <div>
                <h3 style={{ fontSize: '15px', fontWeight: '800', color: theme.text, margin: '0 0 10px 0' }}>Editing Record</h3>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  {[`📅 ${editingLog.date}`, `👥 Group ${editingLog.groupNo}`, `📚 ${editingLog.subject}`].map(b => (
                    <span key={b} style={{ background: theme.pageBg, color: theme.muted, padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: '600' }}>{b}</span>
                  ))}
                </div>
              </div>
              <button onClick={handleSave} style={{ padding: '10px 24px', background: theme.text, color: theme.card, border: 'none', borderRadius: '12px', fontWeight: '700', cursor: 'pointer', fontSize: '14px' }}>💾 Save Changes</button>
            </div>

            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: theme.pageBg }}>
                  {['#', 'Student Name', 'Status', 'Change'].map(h => (
                    <th key={h} style={{ padding: '14px 20px', fontSize: '11px', fontWeight: '800', color: theme.muted, textTransform: 'uppercase', letterSpacing: '0.06em', textAlign: 'left', borderBottom: `1px solid ${theme.border}` }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {editingLog.records.map((r, i) => {
                  const isPresent = r.status === 'Present';
                  const isDark = theme.card === '#1e293b';
                  return (
                    <tr key={i} style={{ borderBottom: `1px solid ${theme.border}`, background: isPresent ? (isDark ? '#052e16' : '#f0fdf4') : (isDark ? '#2d0707' : '#fff5f5') }}>
                      <td style={{ padding: '14px 20px' }}>
                        <div style={{ width: '28px', height: '28px', background: theme.pageBg, borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: '700', color: theme.muted }}>{i + 1}</div>
                      </td>
                      <td style={{ padding: '14px 20px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                          <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: isPresent ? '#16a34a' : '#dc2626', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '800' }}>{r.name.charAt(0)}</div>
                          <p style={{ margin: 0, fontWeight: '700', color: theme.text, fontSize: '14px' }}>{r.name}</p>
                        </div>
                      </td>
                      <td style={{ padding: '14px 20px' }}>
                        <span style={{ padding: '5px 14px', borderRadius: '20px', fontSize: '12px', fontWeight: '700', background: isPresent ? '#dcfce7' : '#fee2e2', color: isPresent ? '#166534' : '#991b1b', border: `1px solid ${isPresent ? '#86efac' : '#fca5a5'}` }}>
                          {isPresent ? '✅ Present' : '❌ Absent'}
                        </span>
                      </td>
                      <td style={{ padding: '14px 20px' }}>
                        <div style={{ display: 'flex', gap: '8px' }}>
                          <button onClick={() => { const nr = [...editingLog.records]; nr[i].status = 'Present'; setEditingLog({ ...editingLog, records: nr }); }} style={{ padding: '7px 14px', borderRadius: '10px', border: 'none', fontWeight: '700', cursor: 'pointer', fontSize: '12px', background: isPresent ? '#dcfce7' : theme.pageBg, color: isPresent ? '#166534' : theme.muted, outline: isPresent ? '1.5px solid #86efac' : `1.5px solid ${theme.border}` }}>Present</button>
                          <button onClick={() => { const nr = [...editingLog.records]; nr[i].status = 'Absent'; setEditingLog({ ...editingLog, records: nr }); }} style={{ padding: '7px 14px', borderRadius: '10px', border: 'none', fontWeight: '700', cursor: 'pointer', fontSize: '12px', background: !isPresent ? '#fee2e2' : theme.pageBg, color: !isPresent ? '#991b1b' : theme.muted, outline: !isPresent ? '1.5px solid #fca5a5' : `1.5px solid ${theme.border}` }}>Absent</button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <button onClick={handleSave} style={{ width: '100%', padding: '16px', background: 'linear-gradient(135deg, #92400e, #d97706)', color: '#fff', border: 'none', borderRadius: '16px', fontSize: '16px', fontWeight: '800', cursor: 'pointer', marginBottom: '10px' }}>
            💾 Save Updated Attendance
          </button>
        </div>
      )}

      {!editingLog && !error && (
        <div style={{ background: theme.card, borderRadius: '20px', padding: '60px', textAlign: 'center', border: `1px solid ${theme.border}`, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
          <p style={{ fontSize: '48px', margin: 0 }}>🗂️</p>
          <p style={{ fontSize: '18px', fontWeight: '800', color: theme.text, margin: 0 }}>No Record Selected</p>
          <p style={{ color: theme.muted, fontSize: '14px', maxWidth: '400px', lineHeight: '1.6', margin: 0 }}>Select a group and date above, then click "Find Records" to view and edit attendance logs.</p>
        </div>
      )}
    </div>
  );
};

export default ViewAttendance;