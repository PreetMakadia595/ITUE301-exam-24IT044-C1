const STATUS_COLORS = {
  booked: '#2563eb',
  'in-transit': '#ea580c',
  'out-for-delivery': '#9333ea',
  delivered: '#16a34a',
  cancelled: '#64748b'
};

export default function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel
}) {
  const pillColor = STATUS_COLORS[status] || '#64748b';

  return (
    <article className="parcel-card">
      <div className="parcel-card-header">
        <div>
          <span className="tracking-label">Waybill / Tracking ID</span>
          <span className="tracking-id">{trackingId}</span>
        </div>
        <div className="badge-row">
          {serviceType === 'express' && <span className="express-tag">EXPRESS</span>}
          <span className="status-pill" style={{ backgroundColor: pillColor }}>
            {status}
          </span>
        </div>
      </div>

      <div className="parcel-details">
        <div className="detail-item">
          <span>Destination</span>
          <strong>{destinationCity}</strong>
        </div>
        <div className="detail-item">
          <span>Weight</span>
          <strong>{weightKg} kg</strong>
        </div>
        <div className="detail-item">
          <span>Service Type</span>
          <strong style={{ textTransform: 'capitalize' }}>{serviceType}</strong>
        </div>
        <div className="detail-item">
          <span>Status</span>
          <strong style={{ textTransform: 'capitalize' }}>{status}</strong>
        </div>
      </div>

      <div className="parcel-card-footer">
        <div>
          <span className="charge-label">Total Charge</span>
          <span className="charge-amount">₹{charge}</span>
        </div>
        {status === 'booked' && (
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => onCancel(trackingId)}
          >
            Cancel
          </button>
        )}
      </div>
    </article>
  );
}
