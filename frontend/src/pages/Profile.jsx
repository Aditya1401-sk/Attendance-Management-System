import React, { useState, useRef } from 'react';

const Profile = ({ user, t, setPage }) => {
  const theme = t || { pageBg: '#f1f5f9', card: '#fff', border: '#e2e8f0', text: '#1e293b', muted: '#64748b', input: '#f8fafc' };
  const fileInputRef = useRef(null);
  const storageKey = `profile_image_${user.id}`;
  const [profileImage, setProfileImage] = useState(() => localStorage.getItem(storageKey) || null);
  const [uploading, setUploading] = useState(false);
  const [uploadMsg, setUploadMsg] = useState('');

  const handleImageClick = () => fileInputRef.current.click();

  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      setUploadMsg('error_type');
      setTimeout(() => setUploadMsg(''), 3000);
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setUploadMsg('error_size');
      setTimeout(() => setUploadMsg(''), 3000);
      return;
    }

    setUploading(true);
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = reader.result;
      localStorage.setItem(storageKey, base64);
      setProfileImage(base64);
      setUploading(false);
      setUploadMsg('success');
      setTimeout(() => setUploadMsg(''), 3000);
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveImage = () => {
    localStorage.removeItem(storageKey);
    setProfileImage(null);
    setUploadMsg('removed');
    setTimeout(() => setUploadMsg(''), 3000);
  };

  const roleColors = {
    admin:   { bg: '#fef3c7', color: '#92400e', gradient: 'linear-gradient(135deg, #92400e, #d97706)' },
    teacher: { bg: '#dbeafe', color: '#1e40af', gradient: 'linear-gradient(135deg, #1e40af, #3b82f6)' },
    student: { bg: '#dcfce7', color: '#166534', gradient: 'linear-gradient(135deg, #166534, #22c55e)' },
  };
  const rc = roleColors[user.role] || roleColors.student;

  const infoItems = [
    { label: 'Full Name',     value: user.name,            icon: '👤' },
    { label: 'Email Address', value: user.email,           icon: '📧' },
    { label: 'System ID',     value: `#${user.id}`,        icon: '🔑' },
    { label: 'User Role',     value: user.role.toUpperCase(), icon: '🎓' },
  ];

  const academicItems = user.role === 'student'
    ? [
        { label: 'Group Number',         value: user.groupNo || 'G1',   icon: '🏢' },
        { label: 'Batch Year',           value: user.year    || '2026', icon: '📅' },
      ]
    : [
        { label: 'Department / Subject', value: user.subject || 'Faculty', icon: '📚' },
      ];

  return (
    <div style={pageWrapper}>

      {/* HEADER BANNER */}
      <div style={{ ...heroBanner, background: rc.gradient }}>
        <div style={decoCircle1}></div>
        <div style={decoCircle2}></div>
        <div style={heroContent}>
          <div style={heroLeft}>
            {/* AVATAR */}
            <div style={{ position: 'relative', flexShrink: 0 }}>
              <div style={{ ...bigAvatar, overflow: 'hidden', padding: 0 }}>
                {profileImage
                  ? <img src={profileImage} alt="Profile" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '22px' }} />
                  : <span style={{ fontSize: '34px', fontWeight: '800', color: '#fff' }}>{user.name.charAt(0)}</span>
                }
              </div>
              <div onClick={handleImageClick} style={{ position: 'absolute', bottom: '-6px', right: '-6px', width: '28px', height: '28px', background: '#fff', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px', cursor: 'pointer', boxShadow: '0 2px 8px rgba(0,0,0,0.2)', border: '2px solid rgba(255,255,255,0.8)' }}>📷</div>
            </div>
            <div>
              <h1 style={heroName}>{user.name}</h1>
              <p style={heroEmail}>{user.email}</p>
              <span style={{ ...rolePill, background: 'rgba(255,255,255,0.2)', color: '#fff' }}>
                {user.role.toUpperCase()}
              </span>
            </div>
          </div>
          <div style={heroRight}>
            <div style={idBadge}>
              <span style={idLabel}>System ID</span>
              <span style={idValue}>#{user.id}</span>
            </div>
          </div>
        </div>
      </div>

      {/* UPLOAD MESSAGES */}
      {uploadMsg === 'success'    && <div style={toastStyle('#f0fdf4','#bbf7d0','#166534')}>✅ Profile image updated successfully!</div>}
      {uploadMsg === 'removed'    && <div style={toastStyle('#fef2f2','#fecaca','#991b1b')}>🗑️ Profile image removed.</div>}
      {uploadMsg === 'error_type' && <div style={toastStyle('#fff7ed','#fed7aa','#c2410c')}>⚠️ Only JPG, PNG, GIF or WEBP images allowed.</div>}
      {uploadMsg === 'error_size' && <div style={toastStyle('#fff7ed','#fed7aa','#c2410c')}>⚠️ Image must be under 2MB.</div>}

      {/* MAIN CONTENT */}
      <div style={mainGrid}>

        {/* LEFT — Actions Card */}
        <div style={{ ...actionsCard, background: theme.card, border: `1px solid ${theme.border}` }}>
          <div style={avatarSection}>
            {/* MEDIUM AVATAR */}
            <div style={{ position: 'relative' }}>
              <div style={{ width: '80px', height: '80px', borderRadius: '22px', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', background: rc.gradient }}>
                {profileImage
                  ? <img src={profileImage} alt="Profile" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  : <span style={{ fontSize: '30px', fontWeight: '800', color: '#fff' }}>{user.name.charAt(0)}</span>
                }
              </div>
              {uploading && (
                <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.4)', borderRadius: '22px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px' }}>⏳</div>
              )}
            </div>
            <h3 style={{ ...cardName, color: theme.text }}>{user.name}</h3>
            <span style={{ ...rolePillSmall, background: rc.bg, color: rc.color }}>
              {user.role.toUpperCase()}
            </span>
          </div>

          <div style={{ ...divider, background: theme.border }}></div>

          <div style={statsGrid}>
            <div style={statItem}>
              <span style={{ ...statNum, color: theme.text }}>
                {user.role === 'student' ? user.groupNo || 'G1' : user.role === 'teacher' ? '1' : 'ALL'}
              </span>
              <span style={{ ...statLbl, color: theme.muted }}>{user.role === 'student' ? 'Group' : user.role === 'teacher' ? 'Subject' : 'Access'}</span>
            </div>
            <div style={{ ...statDivider, background: theme.border }}></div>
            <div style={statItem}>
              <span style={{ ...statNum, color: theme.text }}>{user.role === 'student' ? user.year || '2026' : '2026'}</span>
              <span style={{ ...statLbl, color: theme.muted }}>Year</span>
            </div>
          </div>

          <div style={{ ...divider, background: theme.border }}></div>

          {/* HIDDEN FILE INPUT */}
          <input type="file" ref={fileInputRef} onChange={handleFileChange} style={{ display: 'none' }} accept="image/*" />

          {/* EDIT IMAGE BUTTON */}
          <button
            style={{ ...editBtn, background: theme.text, color: theme.card, opacity: uploading ? 0.7 : 1 }}
            onClick={handleImageClick}
            disabled={uploading}
          >
            {uploading ? '⏳ Uploading...' : '📷 Edit Profile Image'}
          </button>

          {/* REMOVE IMAGE (only show if image exists) */}
          {profileImage && (
            <button
              onClick={handleRemoveImage}
              style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1.5px solid #fca5a5', background: '#fef2f2', color: '#dc2626', fontWeight: '700', cursor: 'pointer', fontSize: '14px' }}
            >
              🗑️ Remove Image
            </button>
          )}

          {/* PRIVACY & SECURITY */}
          <button
            style={{ ...securityBtn, border: `1.5px solid ${theme.border}`, color: theme.muted }}
            onClick={() => setPage('privacySecurity')}
          >
            🔒 Privacy & Security
          </button>

          <div style={statusRow}>
            <div style={statusDot}></div>
            <span style={{ ...statusText, color: theme.muted }}>Account Active</span>
          </div>
        </div>

        {/* RIGHT — Info Card */}
        <div style={{ ...infoCard, background: theme.card, border: `1px solid ${theme.border}` }}>

          {/* Personal Info */}
          <div style={sectionBlock}>
            <div style={sectionHeader}>
              <div style={{ ...sectionIcon, background: theme.pageBg }}>👤</div>
              <div>
                <h3 style={{ ...sectionTitle, color: theme.text }}>Personal Information</h3>
                <p style={{ ...sectionSub, color: theme.muted }}>Your core account details</p>
              </div>
            </div>
            <div style={infoGrid}>
              {infoItems.map((item, i) => (
                <div key={i} style={infoField}>
                  <label style={{ ...fieldLabel, color: theme.muted }}>
                    <span style={fieldIcon}>{item.icon}</span>
                    {item.label}
                  </label>
                  <div style={{ ...valueBox, background: theme.pageBg, color: theme.text, border: `1px solid ${theme.border}` }}>{item.value}</div>
                </div>
              ))}
            </div>
          </div>

          <div style={{ ...sectionDivider, background: theme.border }}></div>

          {/* Academic Info */}
          <div style={sectionBlock}>
            <div style={sectionHeader}>
              <div style={{ ...sectionIcon, background: rc.bg, color: rc.color }}>🎓</div>
              <div>
                <h3 style={{ ...sectionTitle, color: theme.text }}>Academic Context</h3>
                <p style={{ ...sectionSub, color: theme.muted }}>Your academic profile details</p>
              </div>
            </div>
            <div style={infoGrid}>
              {academicItems.map((item, i) => (
                <div key={i} style={infoField}>
                  <label style={{ ...fieldLabel, color: theme.muted }}>
                    <span style={fieldIcon}>{item.icon}</span>
                    {item.label}
                  </label>
                  <div style={{ ...valueBox, background: rc.bg, color: rc.color, borderColor: 'transparent', fontWeight: '800' }}>
                    {item.value}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div style={{ ...sectionDivider, background: theme.border }}></div>

          {/* Footer note */}
          <div style={{ ...footerNote, background: theme.pageBg }}>
            <span>🔒</span>
            <p style={{ ...footerText, color: theme.muted }}>Your data is encrypted and securely stored on AttendHub Cloud. To update your credentials, contact your system administrator.</p>
          </div>

        </div>
      </div>
    </div>
  );
};

// helpers
const toastStyle = (bg, border, color) => ({
  padding: '14px 18px', background: bg, border: `1px solid ${border}`,
  color, borderRadius: '12px', fontWeight: '700', fontSize: '14px',
  display: 'flex', alignItems: 'center', gap: '10px',
});

// --- STYLES ---
const pageWrapper   = { display: 'flex', flexDirection: 'column', gap: '24px' };
const heroBanner    = { borderRadius: '24px', padding: '36px 40px', position: 'relative', overflow: 'hidden' };
const decoCircle1   = { position: 'absolute', width: '300px', height: '300px', borderRadius: '50%', background: 'rgba(255,255,255,0.06)', top: '-100px', right: '80px', pointerEvents: 'none' };
const decoCircle2   = { position: 'absolute', width: '180px', height: '180px', borderRadius: '50%', background: 'rgba(255,255,255,0.08)', bottom: '-60px', right: '40px', pointerEvents: 'none' };
const heroContent   = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px', position: 'relative', zIndex: 1 };
const heroLeft      = { display: 'flex', alignItems: 'center', gap: '24px' };
const bigAvatar     = { width: '80px', height: '80px', background: 'rgba(255,255,255,0.2)', backdropFilter: 'blur(10px)', color: '#fff', borderRadius: '22px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '34px', fontWeight: '800', border: '3px solid rgba(255,255,255,0.3)', flexShrink: 0 };
const heroName      = { color: '#fff', fontSize: '26px', fontWeight: '800', margin: '0 0 4px 0' };
const heroEmail     = { color: 'rgba(255,255,255,0.75)', fontSize: '14px', margin: '0 0 10px 0' };
const rolePill      = { display: 'inline-block', padding: '4px 16px', borderRadius: '20px', fontSize: '11px', fontWeight: '800', letterSpacing: '0.08em', backdropFilter: 'blur(10px)' };
const heroRight     = { zIndex: 1 };
const idBadge       = { background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(10px)', padding: '16px 24px', borderRadius: '16px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' };
const idLabel       = { color: 'rgba(255,255,255,0.7)', fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.06em' };
const idValue       = { color: '#fff', fontSize: '22px', fontWeight: '800' };
const mainGrid      = { display: 'grid', gridTemplateColumns: '280px 1fr', gap: '24px', alignItems: 'start' };
const actionsCard   = { borderRadius: '22px', padding: '28px 24px', boxShadow: '0 2px 8px rgba(0,0,0,0.04)', display: 'flex', flexDirection: 'column', gap: '16px' };
const avatarSection = { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px' };
const cardName      = { fontSize: '16px', fontWeight: '800', margin: 0, textAlign: 'center' };
const rolePillSmall = { display: 'inline-block', padding: '3px 12px', borderRadius: '20px', fontSize: '10px', fontWeight: '800', letterSpacing: '0.07em' };
const divider       = { height: '1px', width: '100%' };
const statsGrid     = { display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '20px' };
const statItem      = { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' };
const statNum       = { fontSize: '20px', fontWeight: '800' };
const statLbl       = { fontSize: '10px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.06em' };
const statDivider   = { width: '1px', height: '36px' };
const editBtn       = { width: '100%', padding: '12px', borderRadius: '12px', border: 'none', fontWeight: '700', cursor: 'pointer', fontSize: '14px' };
const securityBtn   = { width: '100%', padding: '12px', borderRadius: '12px', background: 'transparent', fontWeight: '700', cursor: 'pointer', fontSize: '14px' };
const statusRow     = { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', paddingTop: '4px' };
const statusDot     = { width: '8px', height: '8px', borderRadius: '50%', background: '#22c55e', boxShadow: '0 0 0 3px rgba(34,197,94,0.2)' };
const statusText    = { fontSize: '12px', fontWeight: '600' };
const infoCard      = { borderRadius: '22px', padding: '32px', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' };
const sectionBlock  = { display: 'flex', flexDirection: 'column', gap: '20px' };
const sectionHeader = { display: 'flex', alignItems: 'center', gap: '14px' };
const sectionIcon   = { width: '40px', height: '40px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px', flexShrink: 0 };
const sectionTitle  = { fontSize: '15px', fontWeight: '800', margin: 0 };
const sectionSub    = { fontSize: '12px', margin: '2px 0 0 0' };
const sectionDivider= { height: '1px', margin: '8px 0' };
const infoGrid      = { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' };
const infoField     = { display: 'flex', flexDirection: 'column', gap: '8px' };
const fieldLabel    = { fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'flex', alignItems: 'center', gap: '6px' };
const fieldIcon     = { fontSize: '13px' };
const valueBox      = { padding: '13px 16px', borderRadius: '12px', fontWeight: '600', fontSize: '14px' };
const footerNote    = { display: 'flex', alignItems: 'flex-start', gap: '12px', padding: '16px', borderRadius: '14px' };
const footerText    = { fontSize: '12px', lineHeight: '1.6', margin: 0 };

export default Profile;