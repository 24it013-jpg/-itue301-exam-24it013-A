// A single parcel card. Shows a coloured status badge, an EXPRESS tag,
// the charge and a Cancel button (only while the parcel is still "booked").
function ParcelCard({ trackingId, destinationCity, weightKg, serviceType, status, charge, onCancel }) {
  return (
    <div className="parcel-card">
      <div className="parcel-card-header">
        <span className="tracking-id">{trackingId}</span>
        <div className="parcel-tags">
          {serviceType === 'express' && <span className="tag tag-express">EXPRESS</span>}
          <span className={`badge badge-${status}`}>{status}</span>
        </div>
      </div>

      <div className="parcel-card-body">
        <p>
          <span className="label">Destination:</span> {destinationCity}
        </p>
        <p>
          <span className="label">Weight:</span> {weightKg} kg
        </p>
        <p>
          <span className="label">Service:</span> {serviceType}
        </p>
        <p>
          <span className="label">Charge:</span> Rs. {charge}
        </p>
      </div>

      {/* Cancel is only allowed for parcels that are still booked. */}
      {status === 'booked' && onCancel && (
        <button className="btn btn-danger" onClick={() => onCancel(trackingId)}>
          Cancel Parcel
        </button>
      )}
    </div>
  );
}

export default ParcelCard;
