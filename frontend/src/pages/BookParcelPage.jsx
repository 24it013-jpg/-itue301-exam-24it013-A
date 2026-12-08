import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const API_URL = import.meta.env.VITE_API_URL;

// Same formula as the backend, used only to show a live estimate while typing.
function calculateCharge(weightKg, serviceType) {
  const weight = Number(weightKg) || 0;
  const base = 50 + 20 * weight;
  const total = serviceType === 'express' ? base * 1.5 : base;
  return Math.round(total);
}

function BookParcelPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [hubs, setHubs] = useState([]);
  const [hubsLoading, setHubsLoading] = useState(true);
  const [form, setForm] = useState({
    originHubId: '',
    destinationCity: '',
    weightKg: '',
    serviceType: 'standard'
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [bookedParcel, setBookedParcel] = useState(null);

  // Load the operational hubs once when the page opens.
  useEffect(() => {
    async function loadHubs() {
      try {
        const res = await fetch(`${API_URL}/hubs`);
        const data = await res.json();
        const operational = (data.data || []).filter((hub) => hub.isOperational);
        setHubs(operational);
        if (operational.length > 0) {
          setForm((prev) => ({ ...prev, originHubId: operational[0]._id }));
        }
      } catch (err) {
        setError('Unable to load hubs. Please try again.');
      } finally {
        setHubsLoading(false);
      }
    }
    loadHubs();
  }, []);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  // Charge is calculated during render so it updates as the user types.
  const estimatedCharge = calculateCharge(form.weightKg, form.serviceType);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setBookedParcel(null);
    setLoading(true);

    try {
      const res = await fetch(`${API_URL}/parcels`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          originHubId: form.originHubId,
          destinationCity: form.destinationCity,
          weightKg: Number(form.weightKg),
          serviceType: form.serviceType
        })
      });

      if (res.status === 401) {
        logout();
        navigate('/');
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Booking failed');
      }

      setBookedParcel(data.data);
      setForm((prev) => ({ ...prev, destinationCity: '', weightKg: '' }));
    } catch (err) {
      setError(err.message || 'Unable to book the parcel. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page">
      <h1>Book a Parcel</h1>

      <div className="card form-card">
        {hubsLoading && <p className="info">Loading hubs…</p>}

        <form onSubmit={handleSubmit}>
          <label>Origin Hub</label>
          <select name="originHubId" value={form.originHubId} onChange={handleChange} required>
            {hubs.length === 0 && <option value="">No operational hubs available</option>}
            {hubs.map((hub) => (
              <option key={hub._id} value={hub._id}>
                {hub.name} - {hub.city}
              </option>
            ))}
          </select>

          <label>Destination City</label>
          <input
            type="text"
            name="destinationCity"
            value={form.destinationCity}
            onChange={handleChange}
            placeholder="e.g. Mumbai"
            required
          />

          <label>Weight (kg)</label>
          <input
            type="number"
            name="weightKg"
            value={form.weightKg}
            onChange={handleChange}
            min="0.1"
            max="30"
            step="0.1"
            placeholder="Between 0.1 and 30"
            required
          />

          <label>Service Type</label>
          <select name="serviceType" value={form.serviceType} onChange={handleChange}>
            <option value="standard">Standard</option>
            <option value="express">Express</option>
          </select>

          <div className="charge-preview">
            Estimated Charge: <strong>Rs. {estimatedCharge}</strong>
          </div>

          {error && <p className="error">{error}</p>}

          <button
            className="btn btn-primary btn-block"
            type="submit"
            disabled={loading || hubs.length === 0}
          >
            {loading ? 'Booking…' : 'Book Parcel'}
          </button>
        </form>
      </div>

      {bookedParcel && (
        <div className="card success-card">
          <h2>Parcel Booked</h2>
          <p>
            Your tracking ID is <strong>{bookedParcel.trackingId}</strong>
          </p>
          <p>
            Destination: {bookedParcel.destinationCity} | Charge: Rs. {bookedParcel.charge}
          </p>
        </div>
      )}
    </div>
  );
}

export default BookParcelPage;
