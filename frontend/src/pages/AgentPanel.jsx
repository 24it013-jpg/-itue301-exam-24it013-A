import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const API_URL = import.meta.env.VITE_API_URL;

// The only allowed forward flow of a parcel.
const STATUS_FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];
const FILTERS = ['all', 'booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled'];

// Returns the next status in the flow, or null when there is no next step.
function nextStatus(status) {
  const index = STATUS_FLOW.indexOf(status);
  if (index === -1 || index === STATUS_FLOW.length - 1) return null;
  return STATUS_FLOW[index + 1];
}

// Agent Dashboard: manage every parcel (delivery status update) and the hub network.
function AgentPanel() {
  const { token, role, logout } = useAuth();
  const navigate = useNavigate();

  const [parcels, setParcels] = useState([]);
  const [hubs, setHubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [filter, setFilter] = useState('all');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      // Load parcels and hubs together.
      const [parcelsRes, hubsRes] = await Promise.all([
        fetch(`${API_URL}/parcels`, { headers: { Authorization: `Bearer ${token}` } }),
        fetch(`${API_URL}/hubs`)
      ]);

      if (parcelsRes.status === 401) {
        logout();
        navigate('/');
        return;
      }

      const parcelsData = await parcelsRes.json();
      const hubsData = await hubsRes.json();

      if (!parcelsRes.ok) throw new Error(parcelsData.message || 'Unable to load parcels');
      if (!hubsRes.ok) throw new Error(hubsData.message || 'Unable to load hubs');

      setParcels(parcelsData.data || []);
      setHubs(hubsData.data || []);
    } catch (err) {
      setError('Unable to load the dashboard. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [token, logout, navigate]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Move a parcel to its next status only (booked -> in-transit -> ... -> delivered).
  async function advanceStatus(parcel) {
    const next = nextStatus(parcel.status);
    if (!next) return;
    setMessage('');

    try {
      const res = await fetch(`${API_URL}/parcels/${parcel._id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status: next })
      });

      if (res.status === 401) {
        logout();
        navigate('/');
        return;
      }

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Update failed');

      // Update just this parcel in state instead of reloading everything.
      setParcels((prev) =>
        prev.map((item) => (item._id === data.data._id ? { ...item, status: data.data.status } : item))
      );
      setMessage(`Parcel ${data.data.trackingId} is now "${data.data.status}".`);
    } catch (err) {
      setMessage(err.message || 'Unable to update parcel status');
    }
  }

  async function toggleHub(hub) {
    setMessage('');
    try {
      const res = await fetch(`${API_URL}/hubs/${hub._id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ isOperational: !hub.isOperational })
      });

      if (res.status === 401) {
        logout();
        navigate('/');
        return;
      }

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Update failed');

      setMessage(`${data.data.name} is now ${data.data.isOperational ? 'operational' : 'inactive'}.`);
      loadData();
    } catch (err) {
      setMessage(err.message || 'Unable to update hub');
    }
  }

  const countByStatus = (status) => parcels.filter((p) => p.status === status).length;
  const visibleParcels = filter === 'all' ? parcels : parcels.filter((p) => p.status === filter);

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Agent Dashboard</h1>
          <p className="dashboard-subtitle">
            Signed in as {role} — manage parcels and the hub network.
          </p>
        </div>
        <button className="btn btn-outline" onClick={loadData}>
          Refresh
        </button>
      </div>

      {message && <p className="info">{message}</p>}
      {error && <p className="error">{error}</p>}

      {/* ---- Summary numbers ---- */}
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
          <span className="stat-value">{countByStatus('in-transit')}</span>
          <span className="stat-label">In-Transit</span>
        </div>
        <div className="stat-card">
          <span className="stat-value">{countByStatus('out-for-delivery')}</span>
          <span className="stat-label">Out for Delivery</span>
        </div>
        <div className="stat-card">
          <span className="stat-value">{countByStatus('delivered')}</span>
          <span className="stat-label">Delivered</span>
        </div>
      </div>

      {/* ---- Parcel management ---- */}
      <div className="card">
        <h2>Parcel Management</h2>
        <p className="info">
          Click a button to move a parcel to its next delivery status. Only one step forward is
          allowed: booked → in-transit → out-for-delivery → delivered.
        </p>

        <div className="filters">
          {FILTERS.map((item) => (
            <button
              key={item}
              className={filter === item ? 'filter-btn active' : 'filter-btn'}
              onClick={() => setFilter(item)}
            >
              {item}
            </button>
          ))}
        </div>

        {loading && <p className="info">Loading parcels…</p>}

        {!loading && visibleParcels.length === 0 && (
          <p className="info">No parcels found for this filter.</p>
        )}

        {!loading && visibleParcels.length > 0 && (
          <table className="table">
            <thead>
              <tr>
                <th>Tracking ID</th>
                <th>Customer</th>
                <th>Destination</th>
                <th>Weight</th>
                <th>Service</th>
                <th>Charge</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {visibleParcels.map((parcel) => (
                <tr key={parcel._id}>
                  <td>{parcel.trackingId}</td>
                  <td>{parcel.customerId ? parcel.customerId.name : '—'}</td>
                  <td>{parcel.destinationCity}</td>
                  <td>{parcel.weightKg} kg</td>
                  <td>{parcel.serviceType}</td>
                  <td>Rs. {parcel.charge}</td>
                  <td>
                    <span className={`badge badge-${parcel.status}`}>{parcel.status}</span>
                  </td>
                  <td>
                    {nextStatus(parcel.status) ? (
                      <button
                        className="btn btn-primary btn-small"
                        onClick={() => advanceStatus(parcel)}
                      >
                        Move to {nextStatus(parcel.status)}
                      </button>
                    ) : (
                      '—'
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* ---- Hub management ---- */}
      <div className="card">
        <h2>Hub Management</h2>
        {loading && <p className="info">Loading hubs…</p>}
        <table className="table">
          <thead>
            <tr>
              <th>Name</th>
              <th>City</th>
              <th>Pincode</th>
              <th>Status</th>
              <th>Action</th>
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
                <td>
                  <button className="btn btn-outline btn-small" onClick={() => toggleHub(hub)}>
                    {hub.isOperational ? 'Mark Inactive' : 'Mark Operational'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default AgentPanel;
