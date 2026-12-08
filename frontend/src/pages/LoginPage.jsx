import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const API_URL = import.meta.env.VITE_API_URL;

// Login / Register page. Toggle between the two modes.
function LoginPage() {
  const [mode, setMode] = useState('login'); // 'login' or 'register'
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    role: 'customer'
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);

    const endpoint = mode === 'login' ? '/auth/login' : '/auth/register';
    const body =
      mode === 'login'
        ? { email: form.email, password: form.password }
        : {
            name: form.name,
            email: form.email,
            password: form.password,
            phone: form.phone,
            role: form.role
          };

    try {
      const res = await fetch(`${API_URL}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Request failed');
      }

      login(data.user, data.token);

      // Agents go to the agent panel, customers to their dashboard.
      if (data.user.role === 'agent' || data.user.role === 'admin') {
        navigate('/agent');
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="landing">
      <div className="landing-inner">
        {/* ---- Hero / marketing side ---- */}
        <div className="landing-hero">
          <h1 className="landing-title">SwiftParcel</h1>
          <p className="landing-tagline">
            Fast, reliable courier booking and parcel tracking — all from one simple dashboard.
          </p>

          <div className="feature-grid">
            <div className="feature-card">
              <span className="feature-icon">📦</span>
              <h3>Book Instantly</h3>
              <p>Create a parcel booking in seconds and get an instant charge estimate.</p>
            </div>
            <div className="feature-card">
              <span className="feature-icon">🚚</span>
              <h3>Track Every Step</h3>
              <p>Follow your parcel from booked to in-transit, out for delivery and delivered.</p>
            </div>
            <div className="feature-card">
              <span className="feature-icon">🏢</span>
              <h3>Live Hub Network</h3>
              <p>Choose from operational hubs across the network, updated in real time.</p>
            </div>
            <div className="feature-card">
              <span className="feature-icon">🔒</span>
              <h3>Secure Accounts</h3>
              <p>JWT-based login with encrypted passwords keeps your data safe.</p>
            </div>
          </div>
        </div>

        {/* ---- Login / Register side ---- */}
        <div className="auth-card">
          <h1 className="auth-title">SwiftParcel</h1>
          <p className="auth-subtitle">Courier Booking &amp; Tracking System</p>

          <div className="auth-toggle">
            <button
              className={mode === 'login' ? 'toggle-btn active' : 'toggle-btn'}
              onClick={() => {
                setMode('login');
                setError('');
              }}
              type="button"
            >
              Login
            </button>
            <button
              className={mode === 'register' ? 'toggle-btn active' : 'toggle-btn'}
              onClick={() => {
                setMode('register');
                setError('');
              }}
              type="button"
            >
              Register
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            {mode === 'register' && (
              <>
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
                  placeholder="Optional"
                />

                <label>Register As</label>
                <select name="role" value={form.role} onChange={handleChange}>
                  <option value="customer">Customer</option>
                  <option value="agent">Agent</option>
                </select>
              </>
            )}

            <label>Email</label>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="you@example.com"
              required
            />

            <label>Password</label>
            <input
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              placeholder="Your password"
              required
            />

            {error && <p className="error">{error}</p>}

            <button className="btn btn-primary btn-block" type="submit" disabled={loading}>
              {loading ? 'Please wait…' : mode === 'login' ? 'Login' : 'Create Account'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;
