import React, { useState, useEffect } from 'react';
import axios from 'axios';

const ViewStudentAttendance = ({ user, t }) => {
  const theme = t || { pageBg: '#f1f5f9', card: '#fff', border: '#e2e8f0', text: '#1e293b', muted: '#64748b', input: '#f8fafc' };
  const [history, setHistory] = useState([]);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await axios.get('http://localhost:5000/api/attendance');
        const myRecords = res.data.map(entry => {
          const myStatus = entry.records.find(r => r.name === user.name);
          return myStatus ? { date: entry.date, subject: entry.subject, status: myStatus.status } : null;
        }).filter(item => item !== null);
        setHistory(myRecords);
      } catch (err) { console.error("Error fetching attendance"); }
    };
    fetchHistory();
  }, [user]);

  const getSubjectStats = () => {
    const subjects = {};
    history.forEach(record => {
      if (!subjects[record.subject]) subjects[record.subject] = { present: 0, total: 0, logs: [] };
      subjects[record.subject].total += 1;
      subjects[record.subject].logs.push(record);
      if (record.status === 'Present') subjects[record.subject].present += 1;
    });
    return subjects;
  };

  const subjectStats = getSubjectStats();
  const overall = history.length > 0 ? ((history.filter(h => h.status === 'Present').length / history.length) * 100).toFixed(1) : 0;
  const totalPresent = history.filter(h => h.status === 'Present').length;
  const totalAbsent = history.length - totalPresent;
  const isDark = theme.card === '#1e293b';

  const getStatusColor = (percent) => {
    if (percent >= 75) return { color: '#16a34a', bg: '#dcfce7', border: '#86efac' };
    if (percent >= 50) return { color: '#d97706', bg: '#fef3c7', border: '#fcd34d' };
    return { color: '#dc2626', bg: '#fee2e2', border: '#fca5a5' };
  };

  const overallColor = getStatusColor(parseFloat(overall));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>

      {/* HEADER */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h2 style={{ fontSize: '28px', fontWeight: '800', color: theme.text, margin: 0 }}>My Attendance</h2>
          <p style={{ color: theme.muted, margin: '4px 0 0 0', fontSize: '14px' }}>Track your presence and academic performance</p>
        </div>
        <div style={{ background: 'linear-gradient(135deg, #166534, #22c55e)', padding: '16px 24px', borderRadius: '16px', display: 'flex', alignItems: 'center', gap: '14px', color: '#fff' }}>
          <div style={{ width: '44px', height: '44px', background: 'rgba(255,255,255,0.2)', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '800', fontSize: '20px' }}>{user.name.charAt(0)}</div>
          <div>
            <p style={{ margin: 0, fontSize: '11px', opacity: 0.75, fontWeight: '600', textTransform: 'uppercase' }}>Student</p>
            <p style={{ margin: 0, fontSize: '16px', fontWeight: '800' }}>{user.name}</p>
          </div>
        </div>
      </div>

      {/* OVERALL + SUMMARY */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
        <div style={{ background: theme.card, borderRadius: '20px', padding: '28px', border: `2px solid ${overallColor.border}`, display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
            <div style={{ width: '56px', height: '56px', borderRadius: '16px', background: overallColor.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '26px', flexShrink: 0 }}>📊</div>
            <div>
              <p style={{ color: theme.muted, fontSize: '13px', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em', margin: '0 0 8px 0' }}>Overall Attendance</p>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <span style={{ fontSize: '42px', fontWeight: '800', color: overallColor.color, lineHeight: 1 }}>{overall}%</span>
                <span style={{ padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: '700', background: overallColor.bg, color: overallColor.color, border: `1px solid ${overallColor.border}` }}>
                  {parseFloat(overall) >= 75 ? '✅ Good Standing' : parseFloat(overall) >= 50 ? '⚠️ At Risk' : '❌ Critical'}
                </span>
              </div>
            </div>
          </div>
          <div style={{ height: '8px', background: theme.pageBg, borderRadius: '99px', overflow: 'hidden' }}>
            <div style={{ height: '100%', borderRadius: '99px', width: `${overall}%`, background: overallColor.color, transition: 'width 0.5s ease' }}></div>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
          {[
            { icon: '📚', bg: theme.pageBg, num: history.length, lbl: 'Total Classes', color: theme.text, border: theme.border },
            { icon: '✅', bg: '#dcfce7', num: totalPresent, lbl: 'Present', color: '#16a34a', border: '#bbf7d0' },
            { icon: '❌', bg: '#fee2e2', num: totalAbsent, lbl: 'Absent', color: '#dc2626', border: '#fecaca' },
            { icon: '📖', bg: '#dbeafe', num: Object.keys(subjectStats).length, lbl: 'Subjects', color: '#2563eb', border: '#bfdbfe' },
          ].map((s, i) => (
            <div key={i} style={{ background: theme.card, borderRadius: '16px', padding: '20px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', border: `2px solid ${s.border}` }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: s.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px' }}>{s.icon}</div>
              <span style={{ fontSize: '26px', fontWeight: '800', color: s.color }}>{s.num}</span>
              <span style={{ fontSize: '11px', fontWeight: '700', color: theme.muted, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{s.lbl}</span>
            </div>
          ))}
        </div>
      </div>

      {/* SUBJECT CARDS */}
      {history.length === 0 ? (
        <div style={{ background: theme.card, borderRadius: '20px', padding: '60px', textAlign: 'center', border: `1px solid ${theme.border}`, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
          <p style={{ fontSize: '48px', margin: 0 }}>📭</p>
          <p style={{ fontSize: '18px', fontWeight: '800', color: theme.text, margin: 0 }}>No Attendance Records</p>
          <p style={{ color: theme.muted, fontSize: '14px', maxWidth: '400px', lineHeight: '1.6', margin: 0 }}>Your attendance records will appear here once your teacher marks attendance.</p>
        </div>
      ) : (
        Object.keys(subjectStats).map(subject => {
          const stats = subjectStats[subject];
          const percent = ((stats.present / stats.total) * 100).toFixed(1);
          const sc = getStatusColor(parseFloat(percent));
          return (
            <div key={subject} style={{ background: theme.card, borderRadius: '20px', overflow: 'hidden', border: `1px solid ${theme.border}` }}>
              <div style={{ padding: '24px 28px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', borderBottom: `1px solid ${theme.border}` }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: sc.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px' }}>📚</div>
                  <div>
                    <h3 style={{ fontSize: '17px', fontWeight: '800', color: theme.text, margin: 0 }}>{subject}</h3>
                    <p style={{ fontSize: '12px', color: theme.muted, margin: '3px 0 0 0' }}>{stats.total} classes recorded</p>
                  </div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '8px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span style={{ fontSize: '28px', fontWeight: '800', color: sc.color }}>{percent}%</span>
                    <span style={{ padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: '700', background: sc.bg, color: sc.color, border: `1px solid ${sc.border}` }}>
                      {parseFloat(percent) >= 75 ? 'Good' : parseFloat(percent) >= 50 ? 'At Risk' : 'Critical'}
                    </span>
                  </div>
                  <div style={{ display: 'flex', gap: '12px' }}>
                    <span style={{ fontSize: '12px', color: '#16a34a', fontWeight: '700' }}>✅ {stats.present} Present</span>
                    <span style={{ fontSize: '12px', color: '#dc2626', fontWeight: '700' }}>❌ {stats.total - stats.present} Absent</span>
                  </div>
                </div>
              </div>

              <div style={{ height: '6px', background: theme.pageBg }}>
                <div style={{ height: '100%', width: `${percent}%`, background: sc.color, transition: 'width 0.5s ease' }}></div>
              </div>

              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: theme.pageBg }}>
                    {['#', 'Date', 'Day', 'Status'].map(h => (
                      <th key={h} style={{ padding: '12px 20px', fontSize: '11px', fontWeight: '800', color: theme.muted, textTransform: 'uppercase', letterSpacing: '0.06em', textAlign: 'left', borderBottom: `1px solid ${theme.border}` }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {stats.logs.map((log, i) => {
                    const isPresent = log.status === 'Present';
                    const dayName = new Date(log.date).toLocaleDateString('en-GB', { weekday: 'long' });
                    return (
                      <tr key={i} style={{ borderBottom: `1px solid ${theme.border}`, background: isPresent ? (isDark ? '#052e16' : '#f0fdf4') : (isDark ? '#2d0707' : '#fff5f5') }}>
                        <td style={{ padding: '13px 20px' }}>
                          <div style={{ width: '26px', height: '26px', background: theme.pageBg, borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', fontWeight: '700', color: theme.muted }}>{i + 1}</div>
                        </td>
                        <td style={{ padding: '13px 20px', fontSize: '14px', fontWeight: '700', color: theme.text }}>{log.date}</td>
                        <td style={{ padding: '13px 20px', fontSize: '13px', color: theme.muted }}>{dayName}</td>
                        <td style={{ padding: '13px 20px' }}>
                          <span style={{ padding: '5px 14px', borderRadius: '20px', fontSize: '12px', fontWeight: '700', background: isPresent ? '#dcfce7' : '#fee2e2', color: isPresent ? '#166534' : '#991b1b', border: `1px solid ${isPresent ? '#86efac' : '#fca5a5'}` }}>
                            {isPresent ? '✅ Present' : '❌ Absent'}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          );
        })
      )}
    </div>
  );
};

export default ViewStudentAttendance;