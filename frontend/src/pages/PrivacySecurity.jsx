import React, { useState } from 'react';
import axios from 'axios';
import PasswordInput from '../component/PasswordInput';

const PrivacySecurity = ({ user, t, setPage }) => {
  const theme = t || { pageBg: '#f1f5f9', card: '#fff', border: '#e2e8f0', text: '#1e293b', muted: '#64748b', input: '#f8fafc' };

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword]         = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const [twoFA, setTwoFA]               = useState(false);
  const [loginAlerts, setLoginAlerts]   = useState(true);
  const [sessionTimeout, setSessionTimeout] = useState('30');

  const showMsg = (type) => { setMsg(type); setTimeout(() => setMsg(''), 4000); };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (currentPassword !== user.password) { showMsg('wrong_current'); return; }
    if (newPassword.length < 6)            { showMsg('too_short');     return; }
    if (newPassword !== confirmPassword)   { showMsg('mismatch');      return; }

    setLoading(true);
    try {
      await axios.put(`http://localhost:5000/api/users/${user.id}`, { password: newPassword });
      showMsg('success');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch {
      showMsg('error');
    } finally {
      setLoading(false);
    }
  };

  const labelStyle = {
    display: 'block', fontSize: '11px', fontWeight: '700',
    color: theme.muted, marginBottom: '8px',
    textTransform: 'uppercase', letterSpacing: '0.06em',
  };

  const Toggle = ({ value, onChange, label, desc }) => (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '18px 0', borderBottom: `1px solid ${theme.border}` }}>
      <div>
        <p style={{ margin: 0, fontSize: '14px', fontWeight: '700', color: theme.text }}>{label}</p>
        <p style={{ margin: '3px 0 0 0', fontSize: '12px', color: theme.muted }}>{desc}</p>
      </div>
      <div
        onClick={() => onChange(!value)}
        style={{ width: '46px', height: '26px', borderRadius: '99px', background: value ? '#d97706' : theme.border, position: 'relative', cursor: 'pointer', transition: 'background 0.3s', flexShrink: 0 }}
      >
        <div style={{ position: 'absolute', top: '3px', left: value ? '23px' : '3px', width: '20px', height: '20px', background: '#fff', borderRadius: '50%', transition: 'left 0.3s', boxShadow: '0 1px 4px rgba(0,0,0,0.2)' }}></div>
      </div>
    </div>
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>

      {/* HEADER */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <button onClick={() => setPage('profile')} style={{ width: '40px', height: '40px', borderRadius: '12px', border: `1px solid ${theme.border}`, background: theme.card, color: theme.muted, cursor: 'pointer', fontSize: '18px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>←</button>
          <div>
            <h2 style={{ fontSize: '28px', fontWeight: '800', color: theme.text, margin: 0 }}>Privacy & Security</h2>
            <p style={{ color: theme.muted, margin: '4px 0 0 0', fontSize: '14px' }}>Manage your password and security preferences</p>
          </div>
        </div>
        <div style={{ background: 'linear-gradient(135deg, #1e40af, #3b82f6)', padding: '16px 24px', borderRadius: '16px', display: 'flex', alignItems: 'center', gap: '14px', color: '#fff' }}>
          <span style={{ fontSize: '26px' }}>🔒</span>
          <div>
            <p style={{ margin: 0, fontSize: '11px', opacity: 0.75, fontWeight: '600', textTransform: 'uppercase' }}>Security Level</p>
            <p style={{ margin: 0, fontSize: '18px', fontWeight: '800' }}>Protected</p>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', alignItems: 'start' }}>

        {/* CHANGE PASSWORD */}
        <div style={{ background: theme.card, borderRadius: '22px', padding: '32px', border: `1px solid ${theme.border}`, boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '28px' }}>
            <div style={{ width: '44px', height: '44px', borderRadius: '14px', background: '#dbeafe', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px' }}>🔑</div>
            <div>
              <h3 style={{ fontSize: '16px', fontWeight: '800', color: theme.text, margin: 0 }}>Change Password</h3>
              <p style={{ fontSize: '12px', color: theme.muted, margin: '2px 0 0 0' }}>Update your login credentials</p>
            </div>
          </div>

          {/* MESSAGES */}
          {msg === 'success'       && <div style={alert('#f0fdf4','#bbf7d0','#166534')}>✅ Password changed successfully!</div>}
          {msg === 'wrong_current' && <div style={alert('#fef2f2','#fecaca','#991b1b')}>❌ Current password is incorrect.</div>}
          {msg === 'mismatch'      && <div style={alert('#fef2f2','#fecaca','#991b1b')}>❌ New passwords do not match.</div>}
          {msg === 'too_short'     && <div style={alert('#fff7ed','#fed7aa','#c2410c')}>⚠️ Password must be at least 6 characters.</div>}
          {msg === 'error'         && <div style={alert('#fef2f2','#fecaca','#991b1b')}>❌ Failed to update password. Try again.</div>}

          <form onSubmit={handlePasswordChange} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            <div>
              <label style={labelStyle}>🔒 Current Password</label>
              <PasswordInput value={currentPassword} onChange={e => setCurrentPassword(e.target.value)} placeholder="Enter current password" theme={theme} />
            </div>
            <div>
              <label style={labelStyle}>🔑 New Password</label>
              <PasswordInput value={newPassword} onChange={e => setNewPassword(e.target.value)} placeholder="Enter new password" theme={theme} />
            </div>
            <div>
              <label style={labelStyle}>✅ Confirm New Password</label>
              <PasswordInput value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} placeholder="Confirm new password" theme={theme} />
            </div>

            {/* STRENGTH INDICATOR */}
            {newPassword.length > 0 && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                  <span style={{ fontSize: '11px', fontWeight: '700', color: theme.muted, textTransform: 'uppercase' }}>Password Strength</span>
                  <span style={{ fontSize: '11px', fontWeight: '800', color: strengthColor(newPassword) }}>{strengthLabel(newPassword)}</span>
                </div>
                <div style={{ height: '6px', background: theme.pageBg, borderRadius: '99px', overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${strengthPercent(newPassword)}%`, background: strengthColor(newPassword), borderRadius: '99px', transition: 'width 0.3s' }}></div>
                </div>
              </div>
            )}

            <button type="submit" disabled={loading} style={{ width: '100%', padding: '14px', background: loading ? theme.border : 'linear-gradient(135deg, #1e40af, #3b82f6)', color: loading ? theme.muted : '#fff', border: 'none', borderRadius: '12px', fontSize: '15px', fontWeight: '800', cursor: loading ? 'not-allowed' : 'pointer', transition: 'all 0.2s' }}>
              {loading ? '⏳ Updating...' : '🔒 Update Password'}
            </button>
          </form>
        </div>

        {/* RIGHT COLUMN */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

          {/* SECURITY SETTINGS */}
          <div style={{ background: theme.card, borderRadius: '22px', padding: '32px', border: `1px solid ${theme.border}`, boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '8px' }}>
              <div style={{ width: '44px', height: '44px', borderRadius: '14px', background: '#fef3c7', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px' }}>🛡️</div>
              <div>
                <h3 style={{ fontSize: '16px', fontWeight: '800', color: theme.text, margin: 0 }}>Security Settings</h3>
                <p style={{ fontSize: '12px', color: theme.muted, margin: '2px 0 0 0' }}>Configure your security preferences</p>
              </div>
            </div>

            <Toggle value={twoFA}       onChange={setTwoFA}       label="Two-Factor Authentication" desc="Add an extra layer of security to your account" />
            <Toggle value={loginAlerts} onChange={setLoginAlerts} label="Login Alerts"               desc="Get notified when a new login is detected" />

            <div style={{ padding: '18px 0' }}>
              <p style={{ margin: '0 0 8px 0', fontSize: '14px', fontWeight: '700', color: theme.text }}>Session Timeout</p>
              <p style={{ margin: '0 0 12px 0', fontSize: '12px', color: theme.muted }}>Auto logout after inactivity</p>
              <select value={sessionTimeout} onChange={e => setSessionTimeout(e.target.value)}
                style={{ width: '100%', padding: '11px 14px', borderRadius: '10px', border: `1.5px solid ${theme.border}`, background: theme.input, color: theme.text, fontSize: '14px', outline: 'none' }}>
                <option value="15">15 minutes</option>
                <option value="30">30 minutes</option>
                <option value="60">1 hour</option>
                <option value="120">2 hours</option>
                <option value="never">Never</option>
              </select>
            </div>
          </div>

          {/* ACCOUNT INFO */}
          <div style={{ background: theme.card, borderRadius: '22px', padding: '32px', border: `1px solid ${theme.border}`, boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '20px' }}>
              <div style={{ width: '44px', height: '44px', borderRadius: '14px', background: '#dcfce7', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px' }}>📋</div>
              <div>
                <h3 style={{ fontSize: '16px', fontWeight: '800', color: theme.text, margin: 0 }}>Account Info</h3>
                <p style={{ fontSize: '12px', color: theme.muted, margin: '2px 0 0 0' }}>Your account security details</p>
              </div>
            </div>
            {[
              { label: 'Account ID',    value: `#${user.id}` },
              { label: 'Role',          value: user.role.toUpperCase() },
              { label: 'Email',         value: user.email },
              { label: 'Login Alerts',  value: loginAlerts ? '✅ Enabled' : '❌ Disabled' },
              { label: '2FA Status',    value: twoFA ? '✅ Enabled' : '❌ Disabled' },
            ].map(({ label, value }) => (
              <div key={label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: `1px solid ${theme.border}` }}>
                <span style={{ fontSize: '12px', color: theme.muted, fontWeight: '600' }}>{label}</span>
                <span style={{ fontSize: '13px', color: theme.text, fontWeight: '700' }}>{value}</span>
              </div>
            ))}
          </div>

        </div>
      </div>
    </div>
  );
};

// Password strength helpers
const strengthPercent = (p) => {
  let score = 0;
  if (p.length >= 6)  score += 25;
  if (p.length >= 10) score += 25;
  if (/[A-Z]/.test(p)) score += 25;
  if (/[0-9!@#$%^&*]/.test(p)) score += 25;
  return score;
};
const strengthLabel = (p) => {
  const s = strengthPercent(p);
  if (s <= 25) return 'Weak';
  if (s <= 50) return 'Fair';
  if (s <= 75) return 'Good';
  return 'Strong';
};
const strengthColor = (p) => {
  const s = strengthPercent(p);
  if (s <= 25) return '#dc2626';
  if (s <= 50) return '#d97706';
  if (s <= 75) return '#2563eb';
  return '#16a34a';
};
const alert = (bg, border, color) => ({
  padding: '12px 16px', background: bg, border: `1px solid ${border}`,
  color, borderRadius: '10px', fontWeight: '700', fontSize: '13px',
  marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px',
});

export default PrivacySecurity;