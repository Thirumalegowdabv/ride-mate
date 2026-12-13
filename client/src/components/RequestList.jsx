function RequestList({
  ride,
  requests = ride?.requests || ride?.pendingRequests || [],
  onApprove,
  onDecline,
  busyRequestId,
}) {
  const pendingRequests = Array.isArray(requests) ? requests : [];
  const passengers = Array.isArray(ride?.passengers) ? ride.passengers : [];

  if (pendingRequests.length === 0 && passengers.length === 0) return null;

  return (
    <section className="rides-section" aria-label="Ride participants">
      {pendingRequests.length > 0 && (
        <>
          <div className="rides-heading">
            <h2>Pending Requests</h2>
            <span className="ride-count">{pendingRequests.length}</span>
          </div>
          <ul
            className="ride-grid"
            style={{ listStyle: 'none', margin: 0, padding: 0 }}
          >
            {pendingRequests.map((request, index) => {
              const requestRecord =
                request && typeof request === 'object' ? request : {};
              const requester =
                requestRecord.requester ??
                requestRecord.user ??
                requestRecord.passenger ??
                requestRecord.rider ??
                requestRecord;
              const requesterDetails =
                requester && typeof requester === 'object'
                  ? requester
                  : requestRecord;
              const requestId =
                requestRecord._id ??
                requestRecord.id ??
                requestRecord.requestId;
              const hasRequestId =
                requestId !== null && requestId !== undefined;
              const isBusy =
                hasRequestId &&
                busyRequestId !== null &&
                busyRequestId !== undefined &&
                String(busyRequestId) === String(requestId);

              return (
                <li className="ride-card" key={requestId ?? index}>
                  <div className="ride-card-top">
                    <span className="status-pill">Pending</span>
                    {(requesterDetails.phone || requestRecord.phone) && (
                      <span className="ride-vehicle">
                        {requesterDetails.phone || requestRecord.phone}
                      </span>
                    )}
                  </div>
                  <p className="ride-host">
                    {requesterDetails.name || requestRecord.name || 'Rider'}
                  </p>
                  <div className="ride-card-footer">
                    <button
                      className="button button-primary"
                      disabled={!hasRequestId || !onApprove || isBusy}
                      onClick={() => onApprove?.(ride?._id, requestId)}
                      type="button"
                    >
                      Approve
                    </button>
                    <button
                      className="button button-secondary"
                      disabled={!hasRequestId || !onDecline || isBusy}
                      onClick={() => onDecline?.(ride?._id, requestId)}
                      type="button"
                    >
                      Decline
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
            <h2>Joined Riders</h2>
            <span className="ride-count">{passengers.length}</span>
          </div>
          <ul
            className="ride-grid"
            style={{ listStyle: 'none', margin: 0, padding: 0 }}
          >
            {passengers.map((passenger, index) => {
              const passengerRecord =
                passenger && typeof passenger === 'object' ? passenger : {};
              const riderValue =
                passengerRecord.user ?? passengerRecord.passenger;
              const rider =
                riderValue && typeof riderValue === 'object'
                  ? riderValue
                  : passengerRecord;
              const riderId = rider._id ?? rider.id;

              return (
                <li className="ride-card" key={riderId ?? index}>
                  <div className="ride-card-top">
                    <span className="status-pill">Joined</span>
                    {rider.phone && (
                      <span className="ride-vehicle">{rider.phone}</span>
                    )}
                  </div>
                  <p className="ride-host">{rider.name || 'Rider'}</p>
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
