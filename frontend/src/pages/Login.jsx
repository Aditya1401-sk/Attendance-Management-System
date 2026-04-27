import React, { useState, useEffect } from 'react';
import axios from 'axios';
import PasswordInput from '../component/PasswordInput';

const Login = ({ onLogin, darkMode, t }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [currentFeature, setCurrentFeature] = useState(0);

  const theme = t || { pageBg: '#f1f5f9', card: '#ffffff', border: '#e2e8f0', text: '#1e293b', muted: '#64748b', input: '#f8fafc' };

  const features = [
    { icon: '📊', title: 'Smart Analytics', desc: 'Real-time attendance tracking with instant percentage calculations' },
    { icon: '🎓', title: 'Multi-Role Access', desc: 'Separate dashboards for Admin, Teachers and Students' },
    { icon: '🔒', title: 'Secure & Reliable', desc: 'JWT authentication with 99.9% uptime guarantee' },
    { icon: '📱', title: 'Always Available', desc: 'Access your data anytime from any device' },
  ];

  useEffect(() => {
    // Load Google Sign-In script
    if (!window.google) {
      const script = document.createElement('script');
      script.src = 'https://accounts.google.com/gsi/client';
      script.async = true;
      script.defer = true;
      document.body.appendChild(script);
    }
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentFeature(prev => (prev + 1) % features.length);
    }, 3000);
    return () => clearInterval(timer);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const response = await axios.post('http://localhost:5000/api/login', { email, password });
      if (response.data.success) {
        // Store JWT token
        localStorage.setItem('authToken', response.data.token);
        localStorage.setItem('user', JSON.stringify(response.data.user));
        onLogin(response.data.user);
      }
    } catch (err) {
      setError(err.response?.data?.message || "Invalid credentials. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    setGoogleLoading(true);
    setError('');
    try {
      // Decode JWT credential
      const base64Url = credentialResponse.credential.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(atob(base64).split('').map((c) => {
        return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
      }).join(''));
      
      const decodedToken = JSON.parse(jsonPayload);
      
      // Send to backend
      const response = await axios.post('http://localhost:5000/api/google-login', {
        googleId: decodedToken.sub,
        email: decodedToken.email,
        name: decodedToken.name,
        picture: decodedToken.picture,
      });

      if (response.data.success) {
        localStorage.setItem('authToken', response.data.token);
        localStorage.setItem('user', JSON.stringify(response.data.user));
        onLogin(response.data.user);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Google login failed. Please try again.');
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <div style={{
      height: '100vh', width: '100vw', display: 'flex',
      alignItems: 'center', justifyContent: 'center',
      position: 'fixed', top: 0, left: 0, overflow: 'hidden',
      background: theme.pageBg,
    }}>
      {/* BG DECORATIONS */}
      <div style={{ position: 'absolute', width: '600px', height: '600px', borderRadius: '50%', background: 'rgba(146,64,14,0.06)', top: '-200px', left: '-100px', pointerEvents: 'none' }}></div>
      <div style={{ position: 'absolute', width: '400px', height: '400px', borderRadius: '50%', background: 'rgba(217,119,6,0.05)', bottom: '-100px', right: '-80px', pointerEvents: 'none' }}></div>
      <div style={{ position: 'absolute', width: '200px', height: '200px', borderRadius: '50%', background: 'rgba(146,64,14,0.04)', bottom: '100px', left: '200px', pointerEvents: 'none' }}></div>

      {/* MAIN CARD */}
      <div style={{
        width: '100%', maxWidth: '900px', display: 'flex',
        borderRadius: '28px', overflow: 'hidden',
        position: 'relative', zIndex: 10,
        boxShadow: '0 32px 80px rgba(0,0,0,0.18)', margin: '20px',
      }}>

        {/* LEFT BRAND SIDE */}
        <div style={{
          flex: 1.1,
          background: 'linear-gradient(160deg, #92400e 0%, #b45309 40%, #d97706 100%)',
          padding: '52px 44px', display: 'flex', flexDirection: 'column',
          position: 'relative', overflow: 'hidden',
        }}>
          <div style={{ position: 'absolute', width: '280px', height: '280px', borderRadius: '50%', background: 'rgba(255,255,255,0.05)', top: '-80px', right: '-60px' }}></div>
          <div style={{ position: 'absolute', width: '180px', height: '180px', borderRadius: '50%', background: 'rgba(255,255,255,0.06)', bottom: '60px', right: '30px' }}></div>
          <div style={{ position: 'absolute', width: '100px', height: '100px', borderRadius: '50%', background: 'rgba(255,255,255,0.04)', bottom: '-30px', left: '40px' }}></div>

          {/* LOGO */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '52px', position: 'relative', zIndex: 1 }}>
            <div style={{ width: '46px', height: '46px', background: '#fbbf24', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#78350f', fontWeight: '900', fontSize: '16px', boxShadow: '0 4px 12px rgba(0,0,0,0.2)' }}>AH</div>
            <div>
              <h1 style={{ color: '#fff', fontSize: '22px', fontWeight: '900', margin: 0 }}>AttendHub</h1>
              <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '11px', margin: 0, fontWeight: '500' }}>Attendance Management System</p>
            </div>
          </div>

          {/* HEADLINE */}
          <div style={{ position: 'relative', zIndex: 1, flex: 1 }}>
            <h2 style={{ color: '#fff', fontSize: '34px', fontWeight: '900', margin: '0 0 12px 0', lineHeight: 1.15 }}>
              Precision<br />Presence<br />Tracking.
            </h2>
            <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: '14px', margin: '0 0 40px 0', lineHeight: 1.6 }}>
              Empowering educators with smart, real-time attendance intelligence.
            </p>

            {/* ANIMATED FEATURE CARD */}
            <div style={{ background: 'rgba(255,255,255,0.12)', backdropFilter: 'blur(10px)', borderRadius: '18px', padding: '22px 24px', border: '1px solid rgba(255,255,255,0.15)', marginBottom: '24px' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '14px' }}>
                <div style={{ fontSize: '28px', lineHeight: 1 }}>{features[currentFeature].icon}</div>
                <div>
                  <p style={{ color: '#fbbf24', fontWeight: '800', fontSize: '14px', margin: '0 0 5px 0' }}>{features[currentFeature].title}</p>
                  <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: '13px', margin: 0, lineHeight: 1.5 }}>{features[currentFeature].desc}</p>
                </div>
              </div>
            </div>

            {/* DOTS */}
            <div style={{ display: 'flex', gap: '8px' }}>
              {features.map((_, i) => (
                <div key={i} onClick={() => setCurrentFeature(i)} style={{
                  width: i === currentFeature ? '24px' : '8px', height: '8px',
                  borderRadius: '99px', cursor: 'pointer',
                  background: i === currentFeature ? '#fbbf24' : 'rgba(255,255,255,0.3)',
                  transition: 'all 0.3s ease',
                }}></div>
              ))}
            </div>
          </div>

          {/* BOTTOM STATS */}
          <div style={{ display: 'flex', gap: '24px', marginTop: '40px', position: 'relative', zIndex: 1, paddingTop: '24px', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
            {[['99.9%', 'Uptime'], ['256-bit', 'Encryption'], ['v2.0', 'Version']].map(([val, lbl]) => (
              <div key={lbl}>
                <p style={{ color: '#fbbf24', fontWeight: '800', fontSize: '16px', margin: 0 }}>{val}</p>
                <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '10px', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em', margin: 0 }}>{lbl}</p>
              </div>
            ))}
          </div>
        </div>

        {/* RIGHT FORM SIDE */}
        <div style={{ flex: 1, background: theme.card, padding: '52px 44px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>

          <div style={{ marginBottom: '36px' }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', background: '#fef3c7', color: '#92400e', padding: '5px 14px', borderRadius: '20px', fontSize: '12px', fontWeight: '700', marginBottom: '16px' }}>
              👋 Welcome back!
            </div>
            <h2 style={{ fontSize: '30px', fontWeight: '900', color: theme.text, margin: '0 0 8px 0' }}>Sign in to your account</h2>
            <p style={{ color: theme.muted, fontSize: '14px', margin: 0 }}>Enter your credentials to access the dashboard</p>
          </div>

          {error && (
            <div style={{ padding: '13px 16px', background: '#fef2f2', border: '1px solid #fecaca', color: '#991b1b', borderRadius: '12px', marginBottom: '20px', fontSize: '13px', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '8px' }}>
              ⚠️ {error}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: theme.muted, marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.06em' }}>📧 Email Address</label>
              <input
                type="email"
                placeholder="you@attendhub.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                style={{ width: '100%', padding: '14px 16px', borderRadius: '13px', border: `1.5px solid ${theme.border}`, outline: 'none', fontSize: '15px', background: theme.input, color: theme.text, boxSizing: 'border-box', fontFamily: 'inherit' }}
                onFocus={e => e.target.style.borderColor = '#d97706'}
                onBlur={e => e.target.style.borderColor = theme.border}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: theme.muted, marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.06em' }}>🔒 Password</label>
              <PasswordInput
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                theme={theme}
                style={{ padding: '14px 48px 14px 16px', borderRadius: '13px', border: `1.5px solid ${theme.border}` }}
              />
            </div>

            {/* ROLE PILLS */}
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {[
                { label: 'Admin', color: '#92400e', bg: '#fef3c7' },
                { label: 'Teacher', color: '#1e40af', bg: '#dbeafe' },
                { label: 'Student', color: '#166534', bg: '#dcfce7' },
              ].map(r => (
                <div key={r.label} style={{ padding: '4px 12px', borderRadius: '20px', fontSize: '11px', fontWeight: '700', background: r.bg, color: r.color }}>{r.label}</div>
              ))}
              <span style={{ fontSize: '11px', color: theme.muted, alignSelf: 'center' }}>access levels</span>
            </div>

            <button
              type="submit"
              disabled={loading}
              style={{ width: '100%', padding: '15px', background: loading ? theme.border : 'linear-gradient(135deg, #92400e 0%, #d97706 100%)', color: loading ? theme.muted : '#fff', border: 'none', borderRadius: '13px', fontSize: '16px', fontWeight: '800', cursor: loading ? 'not-allowed' : 'pointer', boxShadow: loading ? 'none' : '0 6px 20px rgba(146,64,14,0.35)', transition: 'all 0.2s' }}
            >
              {loading ? (
                <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}>
                  <span style={{ width: '16px', height: '16px', border: '2px solid rgba(255,255,255,0.3)', borderTop: '2px solid #fff', borderRadius: '50%', display: 'inline-block', animation: 'spin 0.8s linear infinite' }}></span>
                  Authenticating...
                </span>
              ) : '🚀 Enter Dashboard'}
            </button>

            {/* DIVIDER */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', margin: '24px 0 20px' }}>
              <div style={{ flex: 1, height: '1px', background: theme.border }}></div>
              <span style={{ fontSize: '12px', color: theme.muted, fontWeight: '600' }}>OR</span>
              <div style={{ flex: 1, height: '1px', background: theme.border }}></div>
            </div>

            {/* GOOGLE LOGIN */}
            <button
              type="button"
              disabled={googleLoading}
              onClick={() => {
                // Google Sign-In button click - handled by Google SDK
                if (window.google) {
                  window.google.accounts.id.initialize({
                    client_id: 'YOUR_GOOGLE_CLIENT_ID', // Replace with your Google Client ID
                    callback: handleGoogleSuccess,
                    auto_select: false,
                  });
                  window.google.accounts.id.renderButton(
                    document.getElementById('google-signin-btn'),
                    { theme: 'outline', size: 'large', width: '100%' }
                  );
                }
              }}
              style={{
                width: '100%',
                padding: '15px',
                background: googleLoading ? theme.border : '#fff',
                color: googleLoading ? theme.muted : '#1f2937',
                border: `1.5px solid ${theme.border}`,
                borderRadius: '13px',
                fontSize: '16px',
                fontWeight: '800',
                cursor: googleLoading ? 'not-allowed' : 'pointer',
                transition: 'all 0.2s',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '10px'
              }}
            >
              {googleLoading ? (
                <>
                  <span style={{ width: '16px', height: '16px', border: '2px solid rgba(0,0,0,0.3)', borderTop: '2px solid #000', borderRadius: '50%', display: 'inline-block', animation: 'spin 0.8s linear infinite' }}></span>
                  Signing in...
                </>
              ) : (
                <>
                  🔐 Continue with Google
                </>
              )}
            </button>

            {/* Alternative: Inline Google Sign-In Button */}
            <div
              id="google-signin-btn"
              style={{
                display: 'flex',
                justifyContent: 'center',
                width: '100%',
                marginTop: '12px'
              }}
            ></div>
          </form>

          <div style={{ marginTop: '32px', paddingTop: '24px', borderTop: `1px solid ${theme.border}` }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <p style={{ fontSize: '12px', color: theme.muted, margin: 0 }}>© 2026 AttendHub Inc.</p>
              <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#22c55e', boxShadow: '0 0 0 2px rgba(34,197,94,0.2)' }}></div>
                <span style={{ fontSize: '11px', color: theme.muted, fontWeight: '600' }}>All systems operational</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
};

export default Login;
