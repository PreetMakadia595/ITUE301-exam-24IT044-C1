import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ParcelCard from '../components/ParcelCard';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

const STATUS_OPTIONS = ['All', 'booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled'];

export default function MyParcelsPage() {
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const { token, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    let isMounted = true;

    const fetchMyParcels = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await fetch(`${API_URL}/parcels/my`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        if (res.status === 401) {
          logout();
          navigate('/');
          return;
        }

        if (!res.ok) {
          throw new Error('Request failed');
        }

        const data = await res.json();
        if (isMounted) {
          setParcels(data.parcels || []);
        }
      } catch {
        if (isMounted) {
          setError('Unable to load your parcels. Please try again.');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchMyParcels();

    return () => {
      isMounted = false;
    };
  }, [token, logout, navigate]);

  const handleCancel = async (trackingId) => {
    const targetParcel = parcels.find((p) => p.trackingId === trackingId);
    if (!targetParcel) return;

    try {
      const res = await fetch(`${API_URL}/parcels/${targetParcel._id}/cancel`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      if (res.status === 401) {
        logout();
        navigate('/');
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Failed to cancel parcel.');
      }

      setParcels((prev) =>
        prev.map((parcel) => (parcel._id === data.parcel._id ? { ...parcel, ...data.parcel } : parcel))
      );
    } catch (err) {
      setError(err.message || 'Could not cancel parcel.');
    }
  };

  const filteredParcels =
    statusFilter === 'All'
      ? parcels
      : parcels.filter((parcel) => parcel.status === statusFilter);

  const activeCount = parcels.filter((p) =>
    ['booked', 'in-transit', 'out-for-delivery'].includes(p.status)
  ).length;
  const deliveredCount = parcels.filter((p) => p.status === 'delivered').length;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">My Parcels</h1>
          <p className="page-subtitle">Track active deliveries and manage your bookings.</p>
        </div>

        <div className="filter-bar">
          <label className="form-label" htmlFor="statusFilter" style={{ marginBottom: 0 }}>
            Status:
          </label>
          <select
            id="statusFilter"
            className="form-control filter-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            {STATUS_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>
      </div>

      {!loading && parcels.length > 0 && (
        <div className="stats-strip">
          <div className="stat-tile">
            <span>Total Shipments</span>
            <strong>{parcels.length}</strong>
          </div>
          <div className="stat-tile">
            <span>Active Bookings</span>
            <strong style={{ color: '#2563eb' }}>{activeCount}</strong>
          </div>
          <div className="stat-tile">
            <span>Delivered</span>
            <strong style={{ color: '#16a34a' }}>{deliveredCount}</strong>
          </div>
        </div>
      )}

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="loading-state">Loading your parcels...</div>
      ) : filteredParcels.length === 0 ? (
        <div className="empty-state">
          {parcels.length === 0
            ? 'No parcels booked yet. Visit Book Parcel to create your first shipment.'
            : `No parcels found with status "${statusFilter}".`}
        </div>
      ) : (
        <div className="parcel-grid">
          {filteredParcels.map((parcel) => (
            <ParcelCard
              key={parcel._id || parcel.trackingId}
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
      )}
    </div>
  );
}
