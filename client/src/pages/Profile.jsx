import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import api from '../api/axios';

export default function Profile() {
  const { user, login } = useAuth();
  const { addToast } = useToast();

  const [profileForm, setProfileForm] = useState({ name: user?.name || '', email: user?.email || '' });
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [profileLoading, setProfileLoading] = useState(false);
  const [pwLoading, setPwLoading] = useState(false);

  const handleProfileChange = (e) =>
    setProfileForm((p) => ({ ...p, [e.target.name]: e.target.value }));
  const handlePwChange = (e) =>
    setPwForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setProfileLoading(true);
    try {
      const res = await api.patch('/profile', profileForm);
      // Update stored user info
      localStorage.setItem('user', JSON.stringify(res.data.user));
      addToast('Profile updated successfully', 'success');
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to update profile', 'error');
    } finally {
      setProfileLoading(false);
    }
  };

  const handlePwSubmit = async (e) => {
    e.preventDefault();
    if (pwForm.newPassword !== pwForm.confirm) {
      addToast('New passwords do not match', 'error');
      return;
    }
    if (pwForm.newPassword.length < 6) {
      addToast('New password must be at least 6 characters', 'error');
      return;
    }
    setPwLoading(true);
    try {
      await api.patch('/profile/password', {
        currentPassword: pwForm.currentPassword,
        newPassword: pwForm.newPassword,
      });
      setPwForm({ currentPassword: '', newPassword: '', confirm: '' });
      addToast('Password changed successfully', 'success');
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to change password', 'error');
    } finally {
      setPwLoading(false);
    }
  };

  return (
    <div className="page-container" style={{ maxWidth: 640 }}>
      <div style={{ marginBottom: '1.75rem' }}>
        <h2 style={{ fontSize: '1.4rem', fontWeight: 700, color: 'var(--gray-900)' }}>
          Account settings
        </h2>
        <p style={{ color: 'var(--gray-500)', marginTop: 4 }}>
          Manage your profile and security settings.
        </p>
      </div>

      {/* Avatar display */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
        <div style={{
          width: 64, height: 64, borderRadius: '50%',
          background: 'var(--primary-light)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '1.5rem', fontWeight: 700, color: 'var(--primary)',
        }}>
          {user?.name?.charAt(0).toUpperCase()}
        </div>
        <div>
          <div style={{ fontWeight: 600, color: 'var(--gray-900)' }}>{user?.name}</div>
          <div style={{ fontSize: '0.875rem', color: 'var(--gray-500)' }}>{user?.email}</div>
        </div>
      </div>

      {/* Profile form */}
      <div className="card" style={{ marginBottom: '1.25rem' }}>
        <div className="card-header">
          <h3 className="card-title">Profile information</h3>
        </div>
        <form onSubmit={handleProfileSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="form-group">
            <label className="form-label">Full name</label>
            <input
              name="name"
              className="form-input"
              value={profileForm.name}
              onChange={handleProfileChange}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Email address</label>
            <input
              name="email"
              type="email"
              className="form-input"
              value={profileForm.email}
              onChange={handleProfileChange}
              required
            />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button type="submit" className="btn btn-primary" disabled={profileLoading}>
              {profileLoading ? 'Saving…' : 'Save changes'}
            </button>
          </div>
        </form>
      </div>

      {/* Password form */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Change password</h3>
        </div>
        <form onSubmit={handlePwSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="form-group">
            <label className="form-label">Current password</label>
            <input
              name="currentPassword"
              type="password"
              className="form-input"
              value={pwForm.currentPassword}
              onChange={handlePwChange}
              placeholder="Enter your current password"
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">New password</label>
            <input
              name="newPassword"
              type="password"
              className="form-input"
              value={pwForm.newPassword}
              onChange={handlePwChange}
              placeholder="Min. 6 characters"
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Confirm new password</label>
            <input
              name="confirm"
              type="password"
              className="form-input"
              value={pwForm.confirm}
              onChange={handlePwChange}
              placeholder="Repeat new password"
              required
            />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button type="submit" className="btn btn-primary" disabled={pwLoading}>
              {pwLoading ? 'Updating…' : 'Update password'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
