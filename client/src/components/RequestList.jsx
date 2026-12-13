function RequestList({
  ride,
  onApprove,
  onDecline,
  busyRequestId,
}) {
  const pendingRequests = Array.isArray(ride?.requests)
    ? ride.requests.filter((request) => request.status === 'pending')
    : [];
  const passengers = Array.isArray(ride?.passengers) ? ride.passengers : [];

  if (pendingRequests.length === 0 && passengers.length === 0) return null;

  return (
    <section className="rides-section ride-participants" aria-label="Ride participants">
      {pendingRequests.length > 0 && (
        <>
          <div className="rides-heading">
            <h2>Pending Join Requests</h2>
            <span className="ride-count">{pendingRequests.length}</span>
          </div>
          <ul className="ride-grid request-card-list">
            {pendingRequests.map((request, index) => {
              const requester = request.user ?? {};
              const requestId = request._id ?? request.id;
              const isBusy =
                requestId !== null &&
                requestId !== undefined &&
                busyRequestId !== null &&
                busyRequestId !== undefined &&
                String(busyRequestId) === String(requestId);

              return (
                <li className="ride-card request-card" key={requestId ?? index}>
                  <div className="requester-heading">
                    <strong>{requester.name || 'Rider'}</strong>
                    <span className="gender-badge">{request.gender}</span>
                  </div>
                  {requester.phone && (
                    <p className="requester-phone">{requester.phone}</p>
                  )}
                  <p className="request-pickup">
                    <span>Current Location / Pickup Point</span>
                    {request.pickupLocation}
                  </p>
                  <div className="ride-card-footer">
                    <button
                      className="button button-primary"
                      disabled={!requestId || !onApprove || isBusy}
                      onClick={() => onApprove?.(ride._id, requestId)}
                      type="button"
                    >
                      {isBusy ? 'Processing...' : 'Approve'}
                    </button>
                    <button
                      className="button button-secondary"
                      disabled={!requestId || !onDecline || isBusy}
                      onClick={() => onDecline?.(ride._id, requestId)}
                      type="button"
                    >
                      {isBusy ? 'Processing...' : 'Decline'}
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </>
      )}

      {passengers.length > 0 && (
        <>
          <div className="rides-heading">
            <h2>Approved / Joined Riders</h2>
            <span className="ride-count">{passengers.length}</span>
          </div>
          <ul className="ride-grid request-card-list">
            {passengers.map((passenger, index) => {
              const rider =
                passenger && typeof passenger === 'object'
                  ? passenger
                  : {};
              const riderId = rider._id ?? rider.id;

              return (
                <li className="ride-card request-card" key={riderId ?? index}>
                  <div className="requester-heading">
                    <strong>{rider.name || 'Rider'}</strong>
                    <span className="status-pill">Joined</span>
                  </div>
                  {rider.phone && (
                    <p className="requester-phone">{rider.phone}</p>
                  )}
                </li>
              );
            })}
          </ul>
        </>
      )}
    </section>
  );
}

export default RequestList;
