import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import ParcelCard from '../components/ParcelCard.jsx';

const API_URL = import.meta.env.VITE_API_URL;

const FILTERS = ['all', 'booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled'];

function MyParcelsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');

  const loadParcels = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const res = await fetch(`${API_URL}/parcels/my`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      // 401 means the token is missing/expired - log out and go to login.
      if (res.status === 401) {
        logout();
        navigate('/');
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Request failed');
      }

      setParcels(data.data);
    } catch (err) {
      setError('Unable to load your parcels. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [token, logout, navigate]);

  useEffect(() => {
    loadParcels();
  }, [loadParcels]);

  async function handleCancel(trackingId) {
    const parcel = parcels.find((p) => p.trackingId === trackingId);
    if (!parcel) return;

    try {
      const res = await fetch(`${API_URL}/parcels/${parcel._id}/cancel`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` }
      });

      if (res.status === 401) {
        logout();
        navigate('/');
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Unable to cancel parcel');
      }

      // Update just this parcel in state instead of refetching everything.
      setParcels((prev) =>
        prev.map((item) => (item._id === data.data._id ? { ...item, status: data.data.status } : item))
      );
    } catch (err) {
      alert(err.message || 'Unable to cancel parcel');
    }
  }

  // Client-side filtering - no extra API request.
  const visibleParcels = filter === 'all' ? parcels : parcels.filter((p) => p.status === filter);

  return (
    <div className="page">
      <div className="page-header">
        <h1>My Parcels</h1>
        <button className="btn btn-outline" onClick={loadParcels}>
          Refresh
        </button>
      </div>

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

      {loading && <p className="info">Loading your parcels…</p>}
      {error && <p className="error">{error}</p>}

      {!loading && !error && visibleParcels.length === 0 && (
        <p className="info">No parcels found for this filter.</p>
      )}

      <div className="parcel-grid">
        {!loading &&
          !error &&
          visibleParcels.map((parcel) => (
            <ParcelCard
              key={parcel._id}
              trackingId={parcel.trackingId}
              destinationCity={parcel.destinationCity}
              weightKg={parcel.weightKg}
              serviceType={parcel.serviceType}
              status={parcel.status}
              charge={parcel.charge}
              onCancel={handleCancel}
            />
          ))}
      </div>
    </div>
  );
}

export default MyParcelsPage;
