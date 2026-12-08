import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const API_URL = import.meta.env.VITE_API_URL;

// Dashboard shown right after login.
// Customers see a summary of their parcels, agents see the hub summary.
function DashboardPage() {
  const { customer, token, role, logout } = useAuth();
  const navigate = useNavigate();

  const [parcels, setParcels] = useState([]);
  const [hubs, setHubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const isCustomer = role === 'customer';

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      setError('');
      try {
        if (isCustomer) {
          const res = await fetch(`${API_URL}/parcels/my`, {
            headers: { Authorization: `Bearer ${token}` }
          });
          if (res.status === 401) {
            logout();
            navigate('/');
            return;
          }
          const data = await res.json();
          if (!res.ok) throw new Error(data.message || 'Request failed');
          setParcels(data.data || []);
        } else {
          // Agents/admins see the hub summary (this endpoint is cached for 60s).
          const res = await fetch(`${API_URL}/hubs`);
          const data = await res.json();
          if (!res.ok) throw new Error(data.message || 'Request failed');
          setHubs(data.data || []);
        }
      } catch (err) {
        setError('Unable to load your dashboard. Please try again.');
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [isCustomer, token, logout, navigate]);

  // ----- small helpers used to build the stat numbers -----
  const countByStatus = (status) => parcels.filter((p) => p.status === status).length;
  const totalSpent = parcels
    .filter((p) => p.status !== 'cancelled')
    .reduce((sum, p) => sum + (p.charge || 0), 0);
  const recentParcels = parcels.slice(0, 3);
  const operationalHubs = hubs.filter((h) => h.isOperational).length;

  return (
    <div className="page">
      <div className="dashboard-hero">
        <h1>Welcome, {customer?.name}</h1>
        <p className="dashboard-subtitle">
          {isCustomer
            ? 'Here is a quick look at all of your parcel bookings.'
            : 'Here is a quick look at the SwiftParcel network.'}
        </p>
      </div>

      {loading && <p className="info">Loading dashboard…</p>}
      {error && <p className="error">{error}</p>}

      {!loading && !error && isCustomer && (
        <>
          <div className="stat-grid">
            <div className="stat-card">
              <span className="stat-value">{parcels.length}</span>
              <span className="stat-label">Total Parcels</span>
            </div>
            <div className="stat-card">
              <span className="stat-value">{countByStatus('booked')}</span>
              <span className="stat-label">Booked</span>
            </div>
            <div className="stat-card">
              <span className="stat-value">
                {countByStatus('in-transit') + countByStatus('out-for-delivery')}
              </span>
              <span className="stat-label">On the Way</span>
            </div>
            <div className="stat-card">
              <span className="stat-value">{countByStatus('delivered')}</span>
              <span className="stat-label">Delivered</span>
            </div>
            <div className="stat-card">
              <span className="stat-value">Rs. {totalSpent}</span>
              <span className="stat-label">Total Spent</span>
            </div>
          </div>

          <div className="quick-actions">
            <Link className="btn btn-primary" to="/book">
              Book a New Parcel
            </Link>
            <Link className="btn btn-outline" to="/my-parcels">
              View All Parcels
            </Link>
          </div>

          <div className="card">
            <h2>Recent Parcels</h2>
            {recentParcels.length === 0 ? (
              <p className="info">You have not booked any parcel yet.</p>
            ) : (
              <table className="table">
                <thead>
                  <tr>
                    <th>Tracking ID</th>
                    <th>Destination</th>
                    <th>Charge</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentParcels.map((parcel) => (
                    <tr key={parcel._id}>
                      <td>{parcel.trackingId}</td>
                      <td>{parcel.destinationCity}</td>
                      <td>Rs. {parcel.charge}</td>
                      <td>
                        <span className={`badge badge-${parcel.status}`}>{parcel.status}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </>
      )}

      {!loading && !error && !isCustomer && (
        <>
          <div className="stat-grid">
            <div className="stat-card">
              <span className="stat-value">{hubs.length}</span>
              <span className="stat-label">Total Hubs</span>
            </div>
            <div className="stat-card">
              <span className="stat-value">{operationalHubs}</span>
              <span className="stat-label">Operational</span>
            </div>
            <div className="stat-card">
              <span className="stat-value">{hubs.length - operationalHubs}</span>
              <span className="stat-label">Inactive</span>
            </div>
          </div>

          <div className="quick-actions">
            <Link className="btn btn-primary" to="/agent">
              Open Agent Panel
            </Link>
          </div>

          <div className="card">
            <h2>Hub Network</h2>
            <table className="table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>City</th>
                  <th>Pincode</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {hubs.map((hub) => (
                  <tr key={hub._id}>
                    <td>{hub.name}</td>
                    <td>{hub.city}</td>
                    <td>{hub.pincode}</td>
                    <td>
                      <span className={hub.isOperational ? 'badge badge-delivered' : 'badge badge-cancelled'}>
                        {hub.isOperational ? 'operational' : 'inactive'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}

export default DashboardPage;
