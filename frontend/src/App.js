import React, { useState, useEffect } from 'react';
import Login from './pages/Login';
import Sidebar from './component/Sidebar';
import Home from './pages/Home';
import AddUser from './pages/AddUser';
import ManageUsers from './pages/ManageUsers';
import MarkAttendance from './pages/MarkAttendance';
import ViewAttendance from './pages/ViewAttendance'; 
import ViewStudentAttendance from './pages/ViewStudentAttendance'; 
import Profile from './pages/Profile';
import PrivacySecurity from './pages/PrivacySecurity';

function App() {
  const [user, setUser] = useState(null);
  const [activePage, setActivePage] = useState('home');
  const [dashboardSearch, setDashboardSearch] = useState('');
  const [darkMode, setDarkMode] = useState(false);

  // Initialize from localStorage on mount
  useEffect(() => {
    const savedToken = localStorage.getItem('authToken');
    const savedUser = localStorage.getItem('user');
    
    if (savedToken && savedUser) {
      try {
        const userData = JSON.parse(savedUser);
        setUser(userData);
      } catch (err) {
        console.error('Error parsing saved user:', err);
        localStorage.removeItem('authToken');
        localStorage.removeItem('user');
      }
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');
    setUser(null);
    setActivePage('home');
  };

  const t = darkMode ? dark : light;

  if (!user) {
    return <Login onLogin={setUser} darkMode={darkMode} t={t} />;
  }

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  const roleColors = {
    admin: { bg: '#fef3c7', color: '#92400e' },
    teacher: { bg: '#dbeafe', color: '#1e40af' },
    student: { bg: '#dcfce7', color: '#166534' },
  };
  const rc = roleColors[user.role] || roleColors.student;

  return (
    <div style={{ display: 'flex', width: '100%', height: '100%', overflow: 'hidden', position: 'fixed', top: 0, left: 0, background: t.pageBg }}>
      <Sidebar 
        role={user.role} 
        setPage={setActivePage} 
        activePage={activePage} 
        setDashboardSearch={setDashboardSearch}
        darkMode={darkMode}
        toggleDarkMode={() => setDarkMode(!darkMode)}
        onLogout={handleLogout}
        t={t}
      />
      
      <main style={{ 
        flex: 1, 
        height: '100%',
        overflowY: 'auto',
        overflowX: 'hidden',
        padding: '36px 40px',
        display: 'flex',
        flexDirection: 'column',
        boxSizing: 'border-box',
        backgroundColor: t.pageBg,
        scrollbarWidth: 'none',
        msOverflowStyle: 'none',
      }}>

        {activePage === 'home' && <Home user={user} onNavigate={setActivePage} darkMode={darkMode} t={t} />}
        
        {activePage === 'dashboard' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>

            {/* HERO BANNER */}
            <div style={{ background: 'linear-gradient(135deg, #92400e 0%, #b45309 50%, #d97706 100%)', borderRadius: '24px', padding: '36px 40px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px', position: 'relative', overflow: 'hidden' }}>
              <div style={{ position: 'absolute', width: '250px', height: '250px', borderRadius: '50%', background: 'rgba(255,255,255,0.05)', top: '-80px', right: '120px' }}></div>
              <div style={{ position: 'absolute', width: '150px', height: '150px', borderRadius: '50%', background: 'rgba(255,255,255,0.07)', bottom: '-50px', right: '60px' }}></div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', zIndex: 1 }}>
                <p style={{ color: 'rgba(255,255,255,0.75)', fontSize: '14px', margin: 0, fontWeight: '600' }}>{getGreeting()} 👋</p>
                <h1 style={{ color: '#fff', fontSize: '32px', fontWeight: '800', margin: 0 }}>{user.name}</h1>
                <span style={{ display: 'inline-block', padding: '4px 14px', borderRadius: '20px', fontSize: '11px', fontWeight: '800', background: rc.bg, color: rc.color, width: 'fit-content' }}>{user.role.toUpperCase()}</span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', alignItems: 'flex-end', zIndex: 1 }}>
                <button onClick={() => setDarkMode(!darkMode)} style={themeToggle}>
                  {darkMode ? '☀️ Light Mode' : '🌙 Dark Mode'}
                </button>
                <div style={{ background: 'rgba(255,255,255,0.15)', color: '#fff', padding: '8px 16px', borderRadius: '12px', fontSize: '13px', fontWeight: '600' }}>
                  📅 {new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                </div>
                <div style={{ background: 'rgba(255,255,255,0.15)', padding: '10px 16px', borderRadius: '12px', display: 'flex', alignItems: 'center', width: '260px' }}>
                  <span style={{ opacity: 0.5, marginRight: '8px' }}>🔍</span>
                  <input type="text" placeholder="Quick search..." style={{ border: 'none', outline: 'none', background: 'transparent', color: '#fff', fontSize: '14px', width: '100%' }} value={dashboardSearch} onChange={(e) => setDashboardSearch(e.target.value)} />
                </div>
              </div>
            </div>

            {/* STAT CARDS */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px' }}>
              <div style={{ background: t.card, padding: '22px 24px', borderRadius: '20px', display: 'flex', alignItems: 'center', gap: '16px', border: `1px solid ${t.border}`, boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
                <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: '#fff7ed', color: '#92400e', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px' }}>👤</div>
                <div><p style={{ color: t.muted, fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', margin: 0 }}>User Role</p><p style={{ color: t.text, fontSize: '18px', fontWeight: '800', margin: '4px 0 0 0' }}>{user.role.toUpperCase()}</p></div>
              </div>

              {user.role === 'student' ? (<>
                <div style={{ background: t.card, padding: '22px 24px', borderRadius: '20px', display: 'flex', alignItems: 'center', gap: '16px', border: `1px solid ${t.border}` }}>
                  <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: '#fef3c7', color: '#92400e', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px' }}>🏢</div>
                  <div><p style={{ color: t.muted, fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', margin: 0 }}>Group ID</p><p style={{ color: t.text, fontSize: '18px', fontWeight: '800', margin: '4px 0 0 0' }}>{user.groupNo || 'G1'}</p></div>
                </div>
                <div style={{ background: t.card, padding: '22px 24px', borderRadius: '20px', display: 'flex', alignItems: 'center', gap: '16px', border: `1px solid ${t.border}` }}>
                  <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: '#dcfce7', color: '#166534', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px' }}>📅</div>
                  <div><p style={{ color: t.muted, fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', margin: 0 }}>Batch Year</p><p style={{ color: t.text, fontSize: '18px', fontWeight: '800', margin: '4px 0 0 0' }}>{user.year || '2026'}</p></div>
                </div>
              </>) : (
                <div style={{ background: t.card, padding: '22px 24px', borderRadius: '20px', display: 'flex', alignItems: 'center', gap: '16px', border: `1px solid ${t.border}` }}>
                  <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: '#e0f2fe', color: '#0369a1', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px' }}>📚</div>
                  <div><p style={{ color: t.muted, fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', margin: 0 }}>Primary Task</p><p style={{ color: t.text, fontSize: '18px', fontWeight: '800', margin: '4px 0 0 0' }}>{user.role === 'admin' ? 'User Management' : user.subject}</p></div>
                </div>
              )}

              <div style={{ background: t.card, padding: '22px 24px', borderRadius: '20px', display: 'flex', alignItems: 'center', gap: '16px', border: `1px solid ${t.border}` }}>
                <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: '#f0fdf4', color: '#16a34a', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px' }}>🟢</div>
                <div><p style={{ color: t.muted, fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', margin: 0 }}>System</p><p style={{ color: '#16a34a', fontSize: '18px', fontWeight: '800', margin: '4px 0 0 0' }}>Operational</p></div>
              </div>
            </div>

            {/* BOTTOM PANELS */}
            <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '20px' }}>
              <div style={{ background: t.card, padding: '28px', borderRadius: '20px', border: `1px solid ${t.border}`, display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#22c55e', boxShadow: '0 0 0 3px rgba(34,197,94,0.2)' }}></div>
                  <h3 style={{ fontSize: '13px', fontWeight: '800', color: t.text, textTransform: 'uppercase', letterSpacing: '0.08em', margin: 0 }}>System Status</h3>
                </div>
                <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', padding: '14px 16px', borderRadius: '12px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#22c55e' }}></div>
                  <span style={{ fontSize: '14px', color: '#166534' }}>All systems operational. Connected to <b>AttendHub Cloud</b>.</span>
                </div>
                <p style={{ color: t.muted, fontSize: '14px', lineHeight: '1.6', margin: 0 }}>
                  {user.role === 'admin' ? 'Admin access verified. You are authorized to manage system users and roles.' : user.role === 'teacher' ? 'Teacher access verified. You can mark and view attendance records.' : 'Student access verified. You can view your attendance and profile.'}
                </p>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', paddingTop: '8px', borderTop: `1px solid ${t.border}` }}>
                  <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#3b82f6' }}></div>
                  <span style={{ fontSize: '12px', color: t.muted }}>Last login: Just now</span>
                </div>
              </div>

              <div style={{ background: t.card, padding: '28px', borderRadius: '20px', border: `1px solid ${t.border}`, display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <h3 style={{ fontSize: '13px', fontWeight: '800', color: t.text, textTransform: 'uppercase', letterSpacing: '0.08em', margin: 0 }}>Quick Profile</h3>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '16px', background: t.pageBg, borderRadius: '16px' }}>
                  <div style={{ width: '52px', height: '52px', background: 'linear-gradient(135deg, #92400e, #d97706)', color: '#fff', borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '800', fontSize: '22px' }}>{user.name.charAt(0)}</div>
                  <div>
                    <p style={{ fontWeight: '800', color: t.text, margin: 0, fontSize: '15px' }}>{user.name}</p>
                    <p style={{ fontSize: '12px', color: t.muted, margin: '2px 0 6px 0' }}>{user.email}</p>
                    <span style={{ display: 'inline-block', padding: '2px 10px', borderRadius: '20px', fontSize: '10px', fontWeight: '800', background: rc.bg, color: rc.color }}>{user.role.toUpperCase()}</span>
                  </div>
                </div>
                {user.role === 'student' && <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: `1px solid ${t.border}` }}><span style={{ fontSize: '12px', color: t.muted, fontWeight: '600' }}>Group</span><span style={{ fontSize: '13px', color: t.text, fontWeight: '700' }}>{user.groupNo}</span></div>}
                {user.role === 'teacher' && <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: `1px solid ${t.border}` }}><span style={{ fontSize: '12px', color: t.muted, fontWeight: '600' }}>Subject</span><span style={{ fontSize: '13px', color: t.text, fontWeight: '700' }}>{user.subject}</span></div>}
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: `1px solid ${t.border}` }}><span style={{ fontSize: '12px', color: t.muted, fontWeight: '600' }}>ID</span><span style={{ fontSize: '13px', color: t.text, fontWeight: '700' }}>#{user.id}</span></div>
              </div>
            </div>

            {/* FOOTER */}
            <footer style={{ background: darkMode ? '#0f172a' : '#1e293b', borderRadius: '20px', padding: '28px 36px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px', marginBottom: '10px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div style={{ width: '30px', height: '30px', background: '#f59e0b', borderRadius: '8px', color: '#1e293b', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '800', fontSize: '12px' }}>AH</div>
                  <span style={{ color: '#fff', fontWeight: '800', fontSize: '16px' }}>AttendHub</span>
                </div>
                <p style={{ color: '#64748b', fontSize: '12px', margin: 0 }}>Precision Presence Tracking for Educators & Students.</p>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
                {[['99.9%', 'Uptime'], ['256-bit', 'Encryption'], ['v2.0', 'Version']].map(([num, lbl]) => (
                  <div key={lbl} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px' }}>
                    <span style={{ color: '#f59e0b', fontWeight: '800', fontSize: '15px' }}>{num}</span>
                    <span style={{ color: '#64748b', fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{lbl}</span>
                  </div>
                ))}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '4px' }}>
                <p style={{ color: '#94a3b8', fontSize: '13px', fontWeight: '600', margin: 0 }}>© 2026 AttendHub Inc.</p>
                <p style={{ color: '#475569', fontSize: '11px', margin: 0 }}>All rights reserved.</p>
              </div>
            </footer>

          </div>
        )}

        {activePage === 'addUser'          && <AddUser t={t} />}
        {activePage === 'manageUsers'      && <ManageUsers t={t} />}
        {activePage === 'markAttendance'   && <MarkAttendance user={user} t={t} />}
        {activePage === 'viewAttendance'   && (user.role === 'teacher' ? <ViewAttendance user={user} t={t} /> : <ViewStudentAttendance user={user} t={t} />)}
        {activePage === 'myStatus'         && <ViewStudentAttendance user={user} t={t} />}
        {activePage === 'profile'          && <Profile user={user} t={t} setPage={setActivePage} />}
        {activePage === 'privacySecurity'  && <PrivacySecurity user={user} t={t} setPage={setActivePage} />}
      </main>
    </div>
  );
}

// --- THEME TOKENS ---
const light = {
  pageBg: '#f1f5f9',
  card: '#ffffff',
  border: '#e2e8f0',
  text: '#1e293b',
  muted: '#64748b',
  input: '#f8fafc',
};

const dark = {
  pageBg: '#0f172a',
  card: '#1e293b',
  border: '#334155',
  text: '#f1f5f9',
  muted: '#94a3b8',
  input: '#0f172a',
};

const themeToggle = { padding: '8px 18px', background: 'rgba(255,255,255,0.15)', color: '#fff', border: '1px solid rgba(255,255,255,0.3)', borderRadius: '12px', fontWeight: '700', cursor: 'pointer', fontSize: '13px', backdropFilter: 'blur(10px)' };

export default App;
