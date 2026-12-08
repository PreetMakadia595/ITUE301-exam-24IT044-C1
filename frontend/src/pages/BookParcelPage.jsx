import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

export default function BookParcelPage() {
  const [hubs, setHubs] = useState([]);
  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('1');
  const [serviceType, setServiceType] = useState('standard');

  const [loadingHubs, setLoadingHubs] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [bookedTrackingId, setBookedTrackingId] = useState('');

  const { token, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchHubs = async () => {
      try {
        const res = await fetch(`${API_URL}/hubs`);
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.message || 'Failed to load hubs.');
        }
        const hubList = data.hubs || [];
        setHubs(hubList);
        const firstOperational = hubList.find((h) => h.isOperational);
        if (firstOperational) {
          setOriginHubId(firstOperational._id);
        }
      } catch (err) {
        setError(err.message || 'Could not load origin hubs.');
      } finally {
        setLoadingHubs(false);
      }
    };

    fetchHubs();
  }, []);

  // Derived directly during render from controlled input state
  const numericWeight = Number(weightKg);
  const estimatedCharge =
    Number.isFinite(numericWeight) && numericWeight > 0
      ? Math.round((50 + 20 * numericWeight) * (serviceType === 'express' ? 1.5 : 1))
      : 0;

  const selectedHub = hubs.find((h) => h._id === originHubId);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBookedTrackingId('');
    setSubmitting(true);

    try {
      const res = await fetch(`${API_URL}/parcels`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          originHubId,
          destinationCity,
          weightKg: Number(weightKg),
          serviceType
        })
      });

      if (res.status === 401) {
        logout();
        navigate('/');
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Could not book parcel.');
      }

      setBookedTrackingId(data.parcel.trackingId);
      setDestinationCity('');
      setWeightKg('1');
      setServiceType('standard');
    } catch (err) {
      setError(err.message || 'Booking failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="card" style={{ maxWidth: '620px', margin: '0 auto' }}>
      <div className="waybill-banner">
        <div>
          <h1 className="page-title">Book a Parcel</h1>
          <p className="page-subtitle">
            Enter shipment details to receive an instant rate estimate and tracking ID.
          </p>
        </div>
        <span className="waybill-stamp">AIRBILL</span>
      </div>

      <div className="route-preview">
        <span>
          <strong>From:</strong> {selectedHub ? selectedHub.city : 'Origin Hub'}
        </span>
        <span className="route-arrow">&#9992; &mdash;&mdash;&rarr;</span>
        <span>
          <strong>To:</strong> {destinationCity.trim() || 'Destination City'}
        </span>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {bookedTrackingId && (
        <div className="alert alert-success">
          Parcel booked successfully! Your Tracking ID: <strong>{bookedTrackingId}</strong>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label className="form-label" htmlFor="originHub">
            Origin Hub
          </label>
          <select
            id="originHub"
            className="form-control"
            value={originHubId}
            onChange={(e) => setOriginHubId(e.target.value)}
            disabled={loadingHubs}
            required
          >
            <option value="">{loadingHubs ? 'Loading hubs...' : 'Select an origin hub'}</option>
            {hubs.map((hub) => (
              <option key={hub._id} value={hub._id}>
                {hub.name} ({hub.city} - {hub.pincode}){hub.isOperational ? '' : ' [Not Operational]'}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="destinationCity">
            Destination City
          </label>
          <input
            id="destinationCity"
            type="text"
            className="form-control"
            value={destinationCity}
            onChange={(e) => setDestinationCity(e.target.value)}
            placeholder="e.g. Mumbai"
            required
          />
        </div>

        <div className="form-row-2">
          <div className="form-group">
            <label className="form-label" htmlFor="weightKg">
              Weight (kg) — 0.1 to 30 kg
            </label>
            <input
              id="weightKg"
              type="number"
              step="0.1"
              min="0.1"
              max="30"
              className="form-control"
              value={weightKg}
              onChange={(e) => setWeightKg(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="serviceType">
              Service Type
            </label>
            <select
              id="serviceType"
              className="form-control"
              value={serviceType}
              onChange={(e) => setServiceType(e.target.value)}
            >
              <option value="standard">Standard (₹50 + ₹20/kg)</option>
              <option value="express">Express (1.5× Standard)</option>
            </select>
          </div>
        </div>

        <div className="estimate-box">
          <span>Estimated charge: ₹{estimatedCharge}</span>
          <span className="estimate-pill">
            {serviceType === 'express' ? 'Express 1.5×' : 'Standard Rate'}
          </span>
        </div>

        <button type="submit" className="btn btn-primary btn-block" disabled={submitting || loadingHubs}>
          {submitting ? 'Booking Parcel...' : 'Confirm Booking'}
        </button>
      </form>
    </div>
  );
}
