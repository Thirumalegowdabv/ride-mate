import { useState } from 'react';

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
  onComplete,
  busyRideId,
}) {
  const [isJoinFormOpen, setIsJoinFormOpen] = useState(false);
  const [pickupLocation, setPickupLocation] = useState('');
  const [gender, setGender] = useState('');
  const creatorId = getId(ride.creator);
  const currentUserId = getId(currentUser);
  const isCreator = creatorId !== null && creatorId === currentUserId;
  const passengerIds = (ride.passengers || []).map(getId);
  const isJoined =
    currentUserId !== null && passengerIds.includes(currentUserId);
  const hasPendingRequest =
    currentUserId !== null &&
    (ride.requests || []).some(
      (request) =>
        request.status === 'pending' && getId(request.user) === currentUserId,
    );
  const availableSeats = Number(ride.availableSeats ?? ride.seatsAvailable);
  const hasAvailableSeats = Number.isFinite(availableSeats) && availableSeats > 0;
  const isBusy =
    busyRideId !== null &&
    busyRideId !== undefined &&
    String(busyRideId) === String(ride._id);

  const handleJoinSubmit = async (event) => {
    event.preventDefault();
    if (!gender || !pickupLocation.trim() || !onJoin) return;

    const result = await onJoin(ride._id, {
      pickupLocation: pickupLocation.trim(),
      gender,
    });
    if (result === false) return;

    setPickupLocation('');
    setGender('');
    setIsJoinFormOpen(false);
  };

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
        <span className="ride-host-details">
          <span className="ride-host">
            Hosted by {ride.creator?.name || 'Rider'}
          </span>
          {ride.hostGender && (isCreator || isJoined) && (
            <span className="gender-badge">{ride.hostGender}</span>
          )}
        </span>
        {isCreator ? (
          <div className="ride-host-actions">
            {ride.status === 'completed' ? (
              <span className="ride-completed-badge">Ride Completed</span>
            ) : onComplete && ['open', 'full'].includes(ride.status) ? (
              <button
                className="button button-complete"
                disabled={isBusy}
                onClick={() => onComplete(ride._id)}
                type="button"
              >
                {isBusy ? 'Processing...' : 'Mark Ride Completed'}
              </button>
            ) : null}
            {onDelete && (
              <button
                className="button button-danger"
                disabled={isBusy}
                onClick={() => onDelete(ride._id)}
                type="button"
              >
                {isBusy ? 'Processing...' : 'Delete Ride'}
              </button>
            )}
          </div>
        ) : ride.status === 'completed' ? (
          <span className="ride-completed-badge">Ride Completed</span>
        ) : !isCreator &&
          isJoined &&
          ['open', 'full'].includes(ride.status) &&
          onLeave ? (
          <button
            className="button button-secondary"
            disabled={isBusy}
            onClick={() => onLeave(ride._id)}
            type="button"
          >
            {isBusy ? 'Processing...' : 'Leave Ride'}
          </button>
        ) : !isCreator &&
          !isJoined &&
          currentUserId !== null &&
          ride.status === 'open' &&
          hasAvailableSeats &&
          onJoin ? (
          hasPendingRequest ? (
            <span aria-live="polite" className="request-pending-badge">
              Request Pending
            </span>
          ) : (
            <button
              className="button button-primary"
              disabled={isBusy}
              onClick={() => setIsJoinFormOpen((isOpen) => !isOpen)}
              type="button"
            >
              {isJoinFormOpen ? 'Close Request Form' : 'Request to Join'}
            </button>
          )
        ) : null}
      </div>
      {isJoined && !isCreator && (
        <div aria-live="polite" className="request-approved-box">
          <strong>Request Approved</strong>
          <div className="poster-contact-row">
            {ride.hostGender && (
              <span className="gender-badge">{ride.hostGender}</span>
            )}
            {ride.creator?.phone && (
              <span>
                <span className="poster-contact-label">Contact Number</span>
                <a href={`tel:${ride.creator.phone}`}>{ride.creator.phone}</a>
              </span>
            )}
          </div>
        </div>
      )}
      {isJoinFormOpen && (
        <form className="join-request-form" onSubmit={handleJoinSubmit}>
          <label>
            Current Location / Pickup Point
            <input
              autoComplete="street-address"
              disabled={isBusy}
              maxLength={120}
              onChange={(event) => setPickupLocation(event.target.value)}
              placeholder="Where should the host pick you up?"
              required
              value={pickupLocation}
            />
          </label>
          <div className="gender-field">
            <span className="field-label">Gender</span>
            <div aria-label="Your gender" className="gender-toggle" role="group">
              {['Male', 'Female'].map((option) => (
                <button
                  aria-pressed={gender === option}
                  className={`gender-toggle-button${gender === option ? ' active' : ''}`}
                  disabled={isBusy}
                  key={option}
                  onClick={() => setGender(option)}
                  type="button"
                >
                  {option}
                </button>
              ))}
            </div>
          </div>
          <div className="join-request-actions">
            <button
              className="button button-primary"
              disabled={isBusy || !gender}
              type="submit"
            >
              {isBusy ? 'Sending...' : 'Send Request'}
            </button>
            <button
              className="button button-secondary"
              disabled={isBusy}
              onClick={() => {
                setIsJoinFormOpen(false);
                setPickupLocation('');
                setGender('');
              }}
              type="button"
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </article>
  );
}

export default RideCard;
