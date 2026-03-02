import React, { useState } from 'react';

const Sidebar = ({ role, setPage, activePage, setDashboardSearch, darkMode, toggleDarkMode, t }) => {
  const [hoveredItem, setHoveredItem] = useState(null);
  const [isCollapsed, setIsCollapsed] = useState(false);

  const menuItems = [
    { id: 'dashboard',      label: 'Dashboard',         icon: '📊', roles: ['admin', 'teacher', 'student'], desc: 'Overview' },
    { id: 'addUser',        label: 'Add User',           icon: '➕', roles: ['admin'],                      desc: 'Register' },
    { id: 'manageUsers',    label: 'Manage Users',       icon: '👥', roles: ['admin'],                      desc: 'Control' },
    { id: 'markAttendance', label: 'Mark Attendance',    icon: '📝', roles: ['teacher'],                    desc: 'Record' },
    { id: 'viewAttendance', label: 'Attendance Records', icon: '🗂️', roles: ['teacher'],                    desc: 'History' },
    { id: 'myStatus',       label: 'My Attendance',      icon: '📈', roles: ['student'],                    desc: 'Track' },
    { id: 'profile',        label: 'My Profile',         icon: '👤', roles: ['admin', 'teacher', 'student'], desc: 'Account' },
  ];

  const filteredItems = menuItems.filter(item => item.roles.includes(role));

  const roleConfig = {
    admin:   { color: '#f59e0b', bg: 'rgba(245,158,11,0.15)', label: 'Administrator', icon: '⚙️' },
    teacher: { color: '#60a5fa', bg: 'rgba(96,165,250,0.15)', label: 'Teacher',       icon: '📚' },
    student: { color: '#34d399', bg: 'rgba(52,211,153,0.15)', label: 'Student',       icon: '🎓' },
  };
  const rc = roleConfig[role] || roleConfig.student;

  const bg = darkMode ? '#0f172a' : '#1e293b';
  const cardBg = darkMode ? '#1e293b' : '#162032';
  const borderColor = 'rgba(255,255,255,0.06)';

  return (
    <div style={{
      width: isCollapsed ? '80px' : '272px',
      height: '100%',
      backgroundColor: bg,
      display: 'flex',
      flexDirection: 'column',
      position: 'relative',
      overflow: 'hidden',
      transition: 'width 0.3s cubic-bezier(0.4,0,0.2,1)',
      boxShadow: '4px 0 24px rgba(0,0,0,0.2)',
      zIndex: 100,
      flexShrink: 0,
    }}>

      {/* TOP GLOW */}
      <div style={{ position: 'absolute', width: '200px', height: '200px', borderRadius: '50%', background: 'rgba(245,158,11,0.04)', top: '-60px', left: '-60px', pointerEvents: 'none' }}></div>

      {/* HEADER */}
      <div style={{ padding: '24px 20px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: `1px solid ${borderColor}`, position: 'relative', zIndex: 1 }}>
        {!isCollapsed && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ width: '38px', height: '38px', background: 'linear-gradient(135deg, #f59e0b, #d97706)', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#1e293b', fontWeight: '900', fontSize: '14px', flexShrink: 0, boxShadow: '0 4px 12px rgba(245,158,11,0.3)' }}>AH</div>
            <div>
              <h2 style={{ color: '#fff', fontSize: '17px', fontWeight: '800', margin: 0 }}>AttendHub</h2>
              <p style={{ color: 'rgba(255,255,255,0.35)', fontSize: '10px', margin: 0, fontWeight: '500' }}>v2.0 • Management</p>
            </div>
          </div>
        )}
        {isCollapsed && (
          <div style={{ width: '38px', height: '38px', background: 'linear-gradient(135deg, #f59e0b, #d97706)', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#1e293b', fontWeight: '900', fontSize: '14px', margin: '0 auto', boxShadow: '0 4px 12px rgba(245,158,11,0.3)' }}>AH</div>
        )}
        {!isCollapsed && (
          <button onClick={() => setIsCollapsed(true)}
            style={{ background: 'rgba(255,255,255,0.05)', border: `1px solid ${borderColor}`, color: 'rgba(255,255,255,0.4)', borderRadius: '8px', width: '28px', height: '28px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', flexShrink: 0 }}>
            ◀
          </button>
        )}
      </div>

      {/* EXPAND BUTTON when collapsed */}
      {isCollapsed && (
        <button onClick={() => setIsCollapsed(false)}
          style={{ margin: '12px auto 0', background: 'rgba(255,255,255,0.05)', border: `1px solid ${borderColor}`, color: 'rgba(255,255,255,0.4)', borderRadius: '8px', width: '40px', height: '28px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px' }}>
          ▶
        </button>
      )}

      {/* ROLE BADGE */}
      {!isCollapsed && (
        <div style={{ margin: '16px 16px 8px', padding: '14px 16px', background: cardBg, borderRadius: '14px', border: `1px solid ${borderColor}`, display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: rc.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '16px', flexShrink: 0 }}>{rc.icon}</div>
          <div>
            <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '10px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.08em', margin: 0 }}>Logged in as</p>
            <p style={{ color: rc.color, fontSize: '13px', fontWeight: '800', margin: '2px 0 0 0' }}>{rc.label}</p>
          </div>
          <div style={{ marginLeft: 'auto', width: '8px', height: '8px', borderRadius: '50%', background: '#22c55e', boxShadow: '0 0 0 2px rgba(34,197,94,0.2)', flexShrink: 0 }}></div>
        </div>
      )}

      {/* COLLAPSED ROLE ICON */}
      {isCollapsed && (
        <div style={{ margin: '12px auto', width: '40px', height: '40px', borderRadius: '10px', background: rc.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px' }}>{rc.icon}</div>
      )}

      {/* SECTION LABEL */}
      {!isCollapsed && (
        <p style={{ color: 'rgba(255,255,255,0.2)', fontSize: '10px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.1em', margin: '16px 20px 8px' }}>Navigation</p>
      )}

      {/* NAV ITEMS */}
      <nav style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '3px', padding: '0 10px', overflowY: 'auto', overflowX: 'hidden', scrollbarWidth: 'none' }}>
        {filteredItems.map(item => {
          const isActive = activePage === item.id;
          const isHovered = hoveredItem === item.id;
          return (
            <div
              key={item.id}
              onClick={() => { setPage(item.id); setDashboardSearch(''); }}
              onMouseEnter={() => setHoveredItem(item.id)}
              onMouseLeave={() => setHoveredItem(null)}
              title={isCollapsed ? item.label : ''}
              style={{
                display: 'flex', alignItems: 'center', gap: '12px',
                padding: isCollapsed ? '12px' : '12px 14px',
                borderRadius: '12px', cursor: 'pointer',
                transition: 'all 0.2s ease',
                background: isActive ? 'linear-gradient(135deg, rgba(245,158,11,0.2), rgba(217,119,6,0.1))' : isHovered ? 'rgba(255,255,255,0.05)' : 'transparent',
                border: isActive ? '1px solid rgba(245,158,11,0.2)' : '1px solid transparent',
                position: 'relative',
                justifyContent: isCollapsed ? 'center' : 'flex-start',
              }}
            >
              {isActive && (
                <div style={{ position: 'absolute', left: 0, top: '50%', transform: 'translateY(-50%)', width: '3px', height: '60%', background: '#f59e0b', borderRadius: '0 3px 3px 0', boxShadow: '0 0 8px rgba(245,158,11,0.5)' }}></div>
              )}
              <div style={{ width: '36px', height: '36px', borderRadius: '10px', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '17px', background: isActive ? 'rgba(245,158,11,0.15)' : isHovered ? 'rgba(255,255,255,0.05)' : 'transparent', transition: 'all 0.2s' }}>
                {item.icon}
              </div>
              {!isCollapsed && (
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ margin: 0, fontSize: '14px', fontWeight: isActive ? '700' : '600', color: isActive ? '#f59e0b' : isHovered ? '#fff' : 'rgba(255,255,255,0.65)', transition: 'color 0.2s', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.label}</p>
                  <p style={{ margin: 0, fontSize: '10px', color: isActive ? 'rgba(245,158,11,0.6)' : 'rgba(255,255,255,0.25)', fontWeight: '500' }}>{item.desc}</p>
                </div>
              )}
              {!isCollapsed && isActive && (
                <div style={{ color: '#f59e0b', fontSize: '12px', opacity: 0.7, flexShrink: 0 }}>›</div>
              )}
            </div>
          );
        })}
      </nav>

      {/* DIVIDER */}
      <div style={{ height: '1px', background: borderColor, margin: '8px 16px' }}></div>

      {/* BOTTOM SECTION */}
      <div style={{ padding: '12px 10px 24px', display: 'flex', flexDirection: 'column', gap: '8px' }}>

        {/* DARK MODE TOGGLE BUTTON */}
        <button
          onClick={toggleDarkMode}
          onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.08)'}
          onMouseLeave={e => e.currentTarget.style.background = cardBg}
          title={isCollapsed ? (darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode') : ''}
          style={{
            width: '100%',
            padding: isCollapsed ? '12px' : '12px 14px',
            background: cardBg,
            border: `1px solid ${borderColor}`,
            borderRadius: '12px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: isCollapsed ? 'center' : 'space-between',
            gap: '10px',
            transition: 'all 0.2s',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontSize: '16px' }}>{darkMode ? '☀️' : '🌙'}</span>
            {!isCollapsed && (
              <span style={{ fontSize: '13px', color: 'rgba(255,255,255,0.6)', fontWeight: '600' }}>
                {darkMode ? 'Light Mode' : 'Dark Mode'}
              </span>
            )}
          </div>

          {/* TOGGLE SWITCH */}
          {!isCollapsed && (
            <div style={{
              width: '40px', height: '22px',
              background: darkMode ? '#f59e0b' : 'rgba(255,255,255,0.15)',
              borderRadius: '99px',
              position: 'relative',
              transition: 'background 0.3s',
              flexShrink: 0,
            }}>
              <div style={{
                position: 'absolute',
                top: '3px',
                left: darkMode ? '21px' : '3px',
                width: '16px', height: '16px',
                background: '#fff',
                borderRadius: '50%',
                transition: 'left 0.3s',
                boxShadow: '0 1px 4px rgba(0,0,0,0.3)',
              }}></div>
            </div>
          )}
        </button>

        {/* LOGOUT BUTTON */}
        <button
          onClick={() => window.location.reload()}
          onMouseEnter={e => {
            e.currentTarget.style.background = 'rgba(239,68,68,0.15)';
            e.currentTarget.style.borderColor = 'rgba(239,68,68,0.3)';
            e.currentTarget.style.color = '#ef4444';
          }}
          onMouseLeave={e => {
            e.currentTarget.style.background = 'rgba(255,255,255,0.03)';
            e.currentTarget.style.borderColor = borderColor;
            e.currentTarget.style.color = 'rgba(255,255,255,0.4)';
          }}
          title={isCollapsed ? 'Logout' : ''}
          style={{
            width: '100%',
            padding: isCollapsed ? '12px' : '12px 16px',
            background: 'rgba(255,255,255,0.03)',
            color: 'rgba(255,255,255,0.4)',
            border: `1px solid ${borderColor}`,
            borderRadius: '12px', fontWeight: '700',
            cursor: 'pointer', fontSize: '13px',
            display: 'flex', alignItems: 'center',
            justifyContent: isCollapsed ? 'center' : 'flex-start',
            gap: '10px', transition: 'all 0.2s',
          }}
        >
          <span style={{ fontSize: '16px' }}>🚪</span>
          {!isCollapsed && <span>Logout</span>}
        </button>
      </div>
    </div>
  );
};

export default Sidebar;