import { useState } from 'react';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

export default function AgentPanel() {
  const { token } = useAuth();
  const [parcelId, setParcelId] = useState('');
  const [nextStatus, setNextStatus] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleAdvanceStatus = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');

    try {
      const res = await fetch(`${API_URL}/parcels/${parcelId.trim()}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: nextStatus ? JSON.stringify({ status: nextStatus }) : JSON.stringify({})
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Status update failed.');
      }
      setMessage(
        `Updated parcel ${data.parcel.trackingId} to status "${data.parcel.status}".`
      );
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="card" style={{ maxWidth: '660px', margin: '0 auto' }}>
      <div className="waybill-banner">
        <div>
          <h1 className="page-title">Delivery Agent Operations Panel</h1>
          <p className="page-subtitle">
            Authorized workspace for parcel status progression and hub operations.
          </p>
        </div>
        <span className="waybill-stamp">DISPATCH</span>
      </div>

      <div className="flow-stepper">
        <span className="flow-step">booked</span>
        <span className="flow-arrow">&rarr;</span>
        <span className="flow-step">in-transit</span>
        <span className="flow-arrow">&rarr;</span>
        <span className="flow-step">out-for-delivery</span>
        <span className="flow-arrow">&rarr;</span>
        <span className="flow-step" style={{ background: '#dcfce7', color: '#166534' }}>
          delivered
        </span>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {message && <div className="alert alert-success">{message}</div>}

      <form onSubmit={handleAdvanceStatus}>
        <div className="form-group">
          <label className="form-label" htmlFor="parcelId">
            Parcel ID (MongoDB ObjectId)
          </label>
          <input
            id="parcelId"
            type="text"
            className="form-control"
            value={parcelId}
            onChange={(e) => setParcelId(e.target.value)}
            placeholder="Paste parcel _id to advance status"
            required
          />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="nextStatus">
            Target Next Status (optional — auto-advances if blank)
          </label>
          <select
            id="nextStatus"
            className="form-control"
            value={nextStatus}
            onChange={(e) => setNextStatus(e.target.value)}
          >
            <option value="">Auto-advance to next stage</option>
            <option value="in-transit">in-transit</option>
            <option value="out-for-delivery">out-for-delivery</option>
            <option value="delivered">delivered</option>
          </select>
        </div>

        <button type="submit" className="btn btn-primary btn-block">
          Update Parcel Status
        </button>
      </form>
    </div>
  );
}
