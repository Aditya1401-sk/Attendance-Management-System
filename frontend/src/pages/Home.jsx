import React from 'react';

const Home = ({ user, onNavigate, darkMode, t }) => {
  const theme = t || { 
    pageBg: '#f1f5f9', 
    card: '#ffffff', 
    border: '#e2e8f0', 
    text: '#1e293b', 
    muted: '#64748b', 
    input: '#f8fafc' 
  };

  const features = [
    {
      icon: '📊',
      title: 'Smart Analytics',
      description: 'Real-time attendance tracking with instant percentage calculations',
      color: '#3b82f6'
    },
    {
      icon: '🎓',
      title: 'Multi-Role Access',
      description: 'Separate dashboards for Admin, Teachers and Students',
      color: '#10b981'
    },
    {
      icon: '🔒',
      title: 'Secure & Reliable',
      description: '256-bit encryption with JWT authentication',
      color: '#f59e0b'
    },
    {
      icon: '📱',
      title: 'Always Available',
      description: 'Access your data anytime from any device',
      color: '#ec4899'
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '36px' }}>
      
      {/* HERO SECTION */}
      <div style={{
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        borderRadius: '24px',
        padding: '52px 48px',
        color: '#fff',
        textAlign: 'center',
        position: 'relative',
        overflow: 'hidden',
      }}>
        <div style={{
          position: 'absolute',
          width: '300px',
          height: '300px',
          borderRadius: '50%',
          background: 'rgba(255,255,255,0.05)',
          top: '-100px',
          right: '-100px'
        }}></div>
        <div style={{
          position: 'absolute',
          width: '200px',
          height: '200px',
          borderRadius: '50%',
          background: 'rgba(255,255,255,0.06)',
          bottom: '-80px',
          left: '100px'
        }}></div>
        
        <div style={{ position: 'relative', zIndex: 1 }}>
          <h1 style={{
            fontSize: '42px',
            fontWeight: '900',
            margin: '0 0 12px 0',
            lineHeight: 1.2
          }}>
            Welcome to AttendHub
          </h1>
          <p style={{
            fontSize: '18px',
            opacity: 0.9,
            margin: '0 0 28px 0',
            lineHeight: 1.6
          }}>
            Your intelligent attendance management system powered by JWT security and MongoDB
          </p>
          <div style={{
            display: 'flex',
            gap: '12px',
            justifyContent: 'center',
            flexWrap: 'wrap'
          }}>
            <button
              onClick={() => onNavigate('dashboard')}
              style={{
                padding: '14px 28px',
                background: '#fff',
                color: '#667eea',
                border: 'none',
                borderRadius: '12px',
                fontWeight: '800',
                cursor: 'pointer',
                fontSize: '15px',
                transition: 'all 0.2s'
              }}
              onMouseOver={e => e.target.style.transform = 'scale(1.05)'}
              onMouseOut={e => e.target.style.transform = 'scale(1)'}
            >
              🚀 Go to Dashboard
            </button>
            {user.role === 'admin' && (
              <button
                onClick={() => onNavigate('addUser')}
                style={{
                  padding: '14px 28px',
                  background: 'rgba(255,255,255,0.2)',
                  color: '#fff',
                  border: '2px solid rgba(255,255,255,0.5)',
                  borderRadius: '12px',
                  fontWeight: '800',
                  cursor: 'pointer',
                  fontSize: '15px',
                  transition: 'all 0.2s'
                }}
                onMouseOver={e => {
                  e.target.style.background = 'rgba(255,255,255,0.3)';
                  e.target.style.transform = 'scale(1.05)';
                }}
                onMouseOut={e => {
                  e.target.style.background = 'rgba(255,255,255,0.2)';
                  e.target.style.transform = 'scale(1)';
                }}
              >
                ➕ Add New User
              </button>
            )}
          </div>
        </div>
      </div>

      {/* FEATURES GRID */}
      <div>
        <h2 style={{
          fontSize: '28px',
          fontWeight: '800',
          color: theme.text,
          margin: '0 0 24px 0'
        }}>
          Key Features
        </h2>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
          gap: '20px'
        }}>
          {features.map((feature, idx) => (
            <div
              key={idx}
              style={{
                background: theme.card,
                padding: '28px 24px',
                borderRadius: '16px',
                border: `1px solid ${theme.border}`,
                boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                transition: 'all 0.3s',
                cursor: 'pointer'
              }}
              onMouseOver={e => {
                e.currentTarget.style.transform = 'translateY(-4px)';
                e.currentTarget.style.boxShadow = '0 12px 24px rgba(0,0,0,0.08)';
              }}
              onMouseOut={e => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.04)';
              }}
            >
              <div style={{
                fontSize: '40px',
                marginBottom: '14px'
              }}>
                {feature.icon}
              </div>
              <h3 style={{
                fontSize: '18px',
                fontWeight: '800',
                color: theme.text,
                margin: '0 0 8px 0'
              }}>
                {feature.title}
              </h3>
              <p style={{
                fontSize: '14px',
                color: theme.muted,
                margin: 0,
                lineHeight: 1.6
              }}>
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* SECURITY INFO */}
      <div style={{
        background: theme.card,
        padding: '28px',
        borderRadius: '16px',
        border: `2px solid #10b981`,
      }}>
        <div style{{
          display: 'flex',
          alignItems: 'center',
          gap: '16px',
          marginBottom: '16px'
        }}>
          <div style={{
            width: '48px',
            height: '48px',
            background: '#dcfce7',
            borderRadius: '12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '24px'
          }}>
            🔐
          </div>
          <div>
            <h3 style={{
              fontSize: '18px',
              fontWeight: '800',
              color: theme.text,
              margin: '0 0 4px 0'
            }}>
              Enterprise-Grade Security
            </h3>
            <p style={{
              fontSize: '14px',
              color: theme.muted,
              margin: 0
            }}>
              Your data is protected with JWT tokens and MongoDB encryption
            </p>
          </div>
        </div>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
          gap: '16px',
          marginTop: '16px'
        }}>
          {[
            ['🔒', 'JWT Auth', 'Secure token-based authentication'],
            ['📊', 'MongoDB', 'Enterprise database storage'],
            ['🌐', 'OAuth', 'Google login support'],
            ['📸', 'Photo Upload', 'Profile picture storage']
          ].map(([icon, label, desc], idx) => (
            <div key={idx} style={{
              padding: '12px',
              background: theme.pageBg,
              borderRadius: '12px',
              textAlign: 'center'
            }}>
              <div style={{ fontSize: '24px', marginBottom: '6px' }}>{icon}</div>
              <p style={{
                fontSize: '13px',
                fontWeight: '700',
                color: theme.text,
                margin: '0 0 2px 0'
              }}>
                {label}
              </p>
              <p style={{
                fontSize: '11px',
                color: theme.muted,
                margin: 0
              }}>
                {desc}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* QUICK STATS */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '20px'
      }}>
        {[
          ['⭐', '100%', 'Uptime'],
          ['🔐', '256-bit', 'Encryption'],
          ['🚀', 'v3.0', 'Version'],
          ['✅', 'Live', 'Status']
        ].map(([icon, val, label], idx) => (
          <div key={idx} style={{
            background: theme.card,
            padding: '20px',
            borderRadius: '14px',
            border: `1px solid ${theme.border}`,
            textAlign: 'center'
          }}>
            <div style={{ fontSize: '32px', marginBottom: '8px' }}>{icon}</div>
            <p style={{
              fontSize: '16px',
              fontWeight: '800',
              color: theme.text,
              margin: '0 0 4px 0'
            }}>
              {val}
            </p>
            <p style={{
              fontSize: '12px',
              color: theme.muted,
              margin: 0,
              textTransform: 'uppercase',
              fontWeight: '600'
            }}>
              {label}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Home;
