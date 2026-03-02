import React, { useState, useEffect } from 'react';
import axios from 'axios';

const MarkAttendance = ({ user, t }) => {
  const theme = t || { pageBg: '#f1f5f9', card: '#fff', border: '#e2e8f0', text: '#1e293b', muted: '#64748b', input: '#f8fafc' };
  const [allStudents, setAllStudents] = useState([]);
  const [selectedGroup, setSelectedGroup] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [attendance, setAttendance] = useState({});

  useEffect(() => {
    axios.get('http://localhost:5000/api/users').then(res => {
      setAllStudents(res.data.filter(u => u.role === 'student'));
    });
  }, []);

  const filteredStudents = allStudents.filter(s => s.groupNo === selectedGroup);
  const groups = [...new Set(allStudents.map(s => s.groupNo))];
  const presentCount = filteredStudents.filter(s => (attendance[s.id] || 'Present') === 'Present').length;
  const absentCount = filteredStudents.length - presentCount;

  const markAll = (status) => {
    const updated = {};
    filteredStudents.forEach(s => { updated[s.id] = status; });
    setAttendance(updated);
  };

  const handleSubmit = async () => {
    if (!selectedGroup) return alert("Please select a group!");
    const records = filteredStudents.map(s => ({
      studentId: s.id, name: s.name, status: attendance[s.id] || 'Present'
    }));
    await axios.post('http://localhost:5000/api/save-attendance', {
      date, groupNo: selectedGroup, subject: user.subject, records
    });
    alert("Attendance Saved!");
  };

  const selectStyle = { padding: '11px 16px', borderRadius: '12px', border: `1px solid ${theme.border}`, fontSize: '14px', color: theme.text, background: theme.input, minWidth: '180px', outline: 'none' };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>

      {/* HEADER */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h2 style={{ fontSize: '28px', fontWeight: '800', color: theme.text, margin: 0 }}>Mark Attendance</h2>
          <p style={{ color: theme.muted, margin: '4px 0 0 0', fontSize: '14px' }}>Record student presence for your class session</p>
        </div>
        <div style={{ background: 'linear-gradient(135deg, #92400e, #d97706)', padding: '16px 24px', borderRadius: '16px', display: 'flex', alignItems: 'center', gap: '14px', color: '#fff' }}>
          <span style={{ fontSize: '26px' }}>📚</span>
          <div>
            <p style={{ margin: 0, fontSize: '11px', opacity: 0.75, fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Subject</p>
            <p style={{ margin: 0, fontSize: '18px', fontWeight: '800' }}>{user.subject}</p>
          </div>
        </div>
      </div>

      {/* FILTER CARD */}
      <div style={{ background: theme.card, borderRadius: '20px', padding: '28px', border: `1px solid ${theme.border}`, boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
        <div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap', alignItems: 'flex-end' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label style={{ fontSize: '12px', fontWeight: '700', color: theme.muted, textTransform: 'uppercase', letterSpacing: '0.05em' }}>📋 Select Group</label>
            <select style={selectStyle} value={selectedGroup} onChange={(e) => { setSelectedGroup(e.target.value); setAttendance({}); }}>
              <option value="">-- Choose Group --</option>
              {groups.map(g => <option key={g} value={g}>{g}</option>)}
            </select>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label style={{ fontSize: '12px', fontWeight: '700', color: theme.muted, textTransform: 'uppercase', letterSpacing: '0.05em' }}>📅 Select Date</label>
            <input type="date" style={selectStyle} value={date} onChange={(e) => setDate(e.target.value)} />
          </div>
          {filteredStudents.length > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label style={{ fontSize: '12px', fontWeight: '700', color: theme.muted, textTransform: 'uppercase', letterSpacing: '0.05em' }}>⚡ Quick Actions</label>
              <div style={{ display: 'flex', gap: '10px' }}>
                <button onClick={() => markAll('Present')} style={{ padding: '11px 18px', background: '#dcfce7', color: '#166534', border: '1px solid #bbf7d0', borderRadius: '12px', fontWeight: '700', cursor: 'pointer', fontSize: '13px' }}>✅ All Present</button>
                <button onClick={() => markAll('Absent')} style={{ padding: '11px 18px', background: '#fee2e2', color: '#991b1b', border: '1px solid #fecaca', borderRadius: '12px', fontWeight: '700', cursor: 'pointer', fontSize: '13px' }}>❌ All Absent</button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* STATS */}
      {filteredStudents.length > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px' }}>
          {[
            { num: filteredStudents.length, lbl: 'Total Students', color: theme.text, border: theme.border, bg: theme.card },
            { num: presentCount, lbl: 'Present', color: '#16a34a', border: '#bbf7d0', bg: theme.card },
            { num: absentCount, lbl: 'Absent', color: '#dc2626', border: '#fecaca', bg: theme.card },
            { num: `${filteredStudents.length > 0 ? ((presentCount / filteredStudents.length) * 100).toFixed(0) : 0}%`, lbl: 'Attendance Rate', color: '#2563eb', border: '#bfdbfe', bg: theme.card },
          ].map((s, i) => (
            <div key={i} style={{ background: s.bg, borderRadius: '16px', padding: '20px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px', border: `2px solid ${s.border}` }}>
              <span style={{ fontSize: '28px', fontWeight: '800', color: s.color }}>{s.num}</span>
              <span style={{ fontSize: '11px', fontWeight: '700', color: theme.muted, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{s.lbl}</span>
            </div>
          ))}
        </div>
      )}

      {/* TABLE */}
      {selectedGroup && filteredStudents.length > 0 ? (
        <div style={{ background: theme.card, borderRadius: '20px', overflow: 'hidden', border: `1px solid ${theme.border}` }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: theme.pageBg }}>
                {['#', 'Student Name', 'Group', 'Status'].map(h => (
                  <th key={h} style={{ padding: '14px 20px', fontSize: '11px', fontWeight: '800', color: theme.muted, textTransform: 'uppercase', letterSpacing: '0.06em', textAlign: 'left', borderBottom: `1px solid ${theme.border}` }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filteredStudents.map((s, i) => {
                const status = attendance[s.id] || 'Present';
                const isPresent = status === 'Present';
                return (
                  <tr key={s.id} style={{ borderBottom: `1px solid ${theme.border}`, background: isPresent ? (theme.card === '#1e293b' ? '#052e16' : '#f0fdf4') : (theme.card === '#1e293b' ? '#2d0707' : '#fff5f5') }}>
                    <td style={{ padding: '14px 20px' }}>
                      <div style={{ width: '28px', height: '28px', background: theme.pageBg, borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: '700', color: theme.muted }}>{i + 1}</div>
                    </td>
                    <td style={{ padding: '14px 20px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: isPresent ? '#16a34a' : '#dc2626', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '800', fontSize: '15px' }}>{s.name.charAt(0)}</div>
                        <div>
                          <p style={{ margin: 0, fontWeight: '700', color: theme.text, fontSize: '14px' }}>{s.name}</p>
                          <p style={{ margin: 0, fontSize: '11px', color: theme.muted }}>{s.email || 'student@attendhub.com'}</p>
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: '14px 20px' }}>
                      <span style={{ background: '#fef3c7', color: '#92400e', padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: '700' }}>{s.groupNo}</span>
                    </td>
                    <td style={{ padding: '14px 20px' }}>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button onClick={() => setAttendance({ ...attendance, [s.id]: 'Present' })} style={{ padding: '7px 14px', borderRadius: '10px', border: 'none', fontWeight: '700', cursor: 'pointer', fontSize: '12px', background: isPresent ? '#dcfce7' : theme.pageBg, color: isPresent ? '#166534' : theme.muted, border: isPresent ? '1.5px solid #86efac' : `1.5px solid ${theme.border}` }}>✅ Present</button>
                        <button onClick={() => setAttendance({ ...attendance, [s.id]: 'Absent' })} style={{ padding: '7px 14px', borderRadius: '10px', border: 'none', fontWeight: '700', cursor: 'pointer', fontSize: '12px', background: !isPresent ? '#fee2e2' : theme.pageBg, color: !isPresent ? '#991b1b' : theme.muted, border: !isPresent ? '1.5px solid #fca5a5' : `1.5px solid ${theme.border}` }}>❌ Absent</button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div style={{ background: theme.card, borderRadius: '20px', padding: '60px', textAlign: 'center', border: `1px solid ${theme.border}` }}>
          <p style={{ fontSize: '40px', margin: 0 }}>📋</p>
          <p style={{ color: theme.muted, fontSize: '15px', marginTop: '10px' }}>
            {selectedGroup ? `No students found in group ${selectedGroup}` : 'Please select a group to start marking attendance'}
          </p>
        </div>
      )}

      {filteredStudents.length > 0 && (
        <button onClick={handleSubmit} style={{ width: '100%', padding: '16px', background: 'linear-gradient(135deg, #92400e, #d97706)', color: '#fff', border: 'none', borderRadius: '16px', fontSize: '16px', fontWeight: '800', cursor: 'pointer', marginBottom: '10px' }}>
          💾 Submit Attendance for {selectedGroup} — {date}
        </button>
      )}
    </div>
  );
};

export default MarkAttendance;