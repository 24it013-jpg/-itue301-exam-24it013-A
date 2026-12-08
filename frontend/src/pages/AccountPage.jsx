import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const API_URL = import.meta.env.VITE_API_URL;

// Account page: shows the profile stored in MongoDB and lets the user
// update their name and phone. The change is saved to the database through
// PATCH /auth/me and the navbar updates straight away via updateUser().
function AccountPage() {
  const { token, updateUser, logout } = useAuth();
  const navigate = useNavigate();

  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState({ name: '', phone: '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    async function loadProfile() {
      setLoading(true);
      setError('');
      try {
        const res = await fetch(`${API_URL}/auth/me`, {
          headers: { Authorization: `Bearer ${token}` }
        });

        if (res.status === 401) {
          logout();
          navigate('/');
          return;
        }

        const data = await res.json();
        if (!res.ok) throw new Error(data.message || 'Request failed');

        setProfile(data.data);
        setForm({ name: data.data.name || '', phone: data.data.phone || '' });
      } catch (err) {
        setError('Unable to load your profile. Please try again.');
      } finally {
        setLoading(false);
      }
    }
    loadProfile();
  }, [token, logout, navigate]);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setMessage('');
    setSaving(true);

    try {
      const res = await fetch(`${API_URL}/auth/me`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ name: form.name, phone: form.phone })
      });

      if (res.status === 401) {
        logout();
        navigate('/');
        return;
      }

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Update failed');

      setProfile(data.data);
      setMessage('Profile updated successfully.');

      // Keep the navbar (and the rest of the app) in sync with the new details.
      updateUser({
        id: data.data.id,
        name: data.data.name,
        email: data.data.email,
        role: data.data.role
      });
    } catch (err) {
      setError(err.message || 'Unable to update your profile.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="page">
      <h1>My Account</h1>

      {loading && <p className="info">Loading your profile…</p>}
      {error && <p className="error">{error}</p>}

      {!loading && profile && (
        <div className="account-grid">
          <div className="card">
            <h2>Profile Details</h2>
            <p className="account-row">
              <span className="label">Name:</span> {profile.name}
            </p>
            <p className="account-row">
              <span className="label">Email:</span> {profile.email}
            </p>
            <p className="account-row">
              <span className="label">Phone:</span> {profile.phone || 'Not provided'}
            </p>
            <p className="account-row">
              <span className="label">Role:</span>{' '}
              <span className="badge badge-booked">{profile.role}</span>
            </p>
            {profile.createdAt && (
              <p className="account-row">
                <span className="label">Member since:</span>{' '}
                {new Date(profile.createdAt).toLocaleDateString()}
              </p>
            )}
          </div>

          <div className="card form-card">
            <h2>Edit Profile</h2>
            <form onSubmit={handleSubmit}>
              <label>Full Name</label>
              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Your name"
                required
              />

              <label>Phone</label>
              <input
                type="text"
                name="phone"
                value={form.phone}
                onChange={handleChange}
                placeholder="Your phone number"
              />

              {message && <p className="info">{message}</p>}

              <button className="btn btn-primary btn-block" type="submit" disabled={saving}>
                {saving ? 'Saving…' : 'Save Changes'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default AccountPage;
