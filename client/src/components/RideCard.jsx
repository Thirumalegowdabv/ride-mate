const getId = (value) => {
  if (value === null || value === undefined) return null;
  const id = typeof value === 'object' ? value._id ?? value.id : value;
  return id === null || id === undefined ? null : String(id);
};

const formatDeparture = (date) => {
  if (!date) return 'Departure time unavailable';
  const parsedDate = new Date(date);
  if (Number.isNaN(parsedDate.getTime())) return 'Departure time unavailable';

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(parsedDate);
};

const formatFare = (ride) => {
  const perSeatFare = Number(ride.farePerSeat);
  const totalSeats = Number(ride.totalSeats);
  const totalFare = Number(ride.totalFare);
  const fare =
    ride.farePerSeat !== null && ride.farePerSeat !== undefined &&
    Number.isFinite(perSeatFare)
      ? perSeatFare
      : Number.isFinite(totalFare) && totalSeats > 0
        ? totalFare / totalSeats
        : null;

  if (fare === null) return 'Fare unavailable';

  return `${new Intl.NumberFormat(undefined, {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(fare)} / seat`;
};

function RideCard({
  ride,
  currentUser,
  onJoin,
  onLeave,
  onDelete,
  busyRideId,
}) {
  const creatorId = getId(ride.creator);
  const currentUserId = getId(currentUser);
  const isHost = creatorId !== null && creatorId === currentUserId;
  const passengerIds = (ride.passengers || []).map(getId);
  const hasJoined =
    currentUserId !== null && passengerIds.includes(currentUserId);
  const availableSeats = Number(ride.availableSeats ?? ride.seatsAvailable);
  const hasAvailableSeats = Number.isFinite(availableSeats) && availableSeats > 0;
  const isBusy =
    busyRideId !== null &&
    busyRideId !== undefined &&
    String(busyRideId) === String(ride._id);

  return (
    <article className="ride-card">
      <div className="ride-card-top">
        <span className={`status-pill status-${ride.status}`}>
          {ride.status}
        </span>
        {ride.vehicleType && (
          <span className="ride-vehicle">{ride.vehicleType}</span>
        )}
      </div>
      <div className="ride-route">
        <div className="route-point">
          <span className="point-indicator point-origin" />
          <div>
            <span className="route-label">Pickup Hub</span>
            <strong>{ride.origin}</strong>
          </div>
        </div>
        <div className="route-point">
          <span className="point-indicator point-destination" />
          <div>
            <span className="route-label">Destination</span>
            <strong>{ride.destination}</strong>
          </div>
        </div>
      </div>
      <div className="ride-details">
        <span>
          <span aria-hidden="true">◷</span> {formatDeparture(ride.departureTime)}
        </span>
        <span>
          <span aria-hidden="true">♙</span>{' '}
          {Number.isFinite(availableSeats) ? availableSeats : '—'} of{' '}
          {ride.totalSeats ?? '—'} seats
        </span>
        <strong>{formatFare(ride)}</strong>
      </div>
      {ride.notes && <p className="ride-notes">{ride.notes}</p>}
      <div className="ride-card-footer">
        <span className="ride-host">
          Hosted by {ride.creator?.name || 'Rider'}
        </span>
        {isHost && onDelete ? (
          <button
            className="button button-danger"
            disabled={isBusy}
            onClick={() => onDelete(ride._id)}
            type="button"
          >
            {isBusy ? 'Processing...' : 'Delete Ride'}
          </button>
        ) : !isHost && hasJoined && onLeave ? (
          <button
            className="button button-secondary"
            disabled={isBusy}
            onClick={() => onLeave(ride._id)}
            type="button"
          >
            {isBusy ? 'Processing...' : 'Leave Ride'}
          </button>
        ) : !isHost &&
          !hasJoined &&
          ride.status === 'open' &&
          hasAvailableSeats &&
          onJoin ? (
          <button
            className="button button-primary"
            disabled={isBusy}
            onClick={() => onJoin(ride._id)}
            type="button"
          >
            {isBusy ? 'Processing...' : 'Join Ride'}
          </button>
        ) : null}
      </div>
    </article>
  );
}

export default RideCard;
