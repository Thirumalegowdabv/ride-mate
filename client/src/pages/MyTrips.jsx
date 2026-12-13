import { useCallback, useEffect, useMemo, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  approveJoinRequest,
  completeRide,
  declineJoinRequest,
  deleteRide,
  getRides,
  leaveRide,
} from '../services/api';
import RideCard from '../components/RideCard';
import RequestList from '../components/RequestList';

const getId = (value) => {
  if (value === null || value === undefined) return null;
  const id = typeof value === 'object' ? value._id ?? value.id : value;
  return id === null || id === undefined ? null : String(id);
};

const getRideList = (response) => {
  const data = response.data?.data ?? response.data;
  return data?.rides ?? [];
};

const getUpdatedRide = (response) => {
  const data = response.data?.data ?? response.data;
  return data?.ride;
};

function MyTrips({ refreshTrigger }) {
  const { user } = useAuth();
  const [rides, setRides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [busyRideId, setBusyRideId] = useState(null);
  const [busyRequestId, setBusyRequestId] = useState(null);
  const [activeTab, setActiveTab] = useState('hosted');
  const userId = getId(user);

  const loadRides = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const response = await getRides({ status: 'all' });
      const fetchedRides = getRideList(response);
      fetchedRides.sort(
        (left, right) =>
          new Date(left.departureTime) - new Date(right.departureTime),
      );
      setRides(fetchedRides);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          requestError.message ||
          'Failed to load your trips.',
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(loadRides, 0);
    return () => window.clearTimeout(timer);
  }, [loadRides, refreshTrigger]);

  const { hostedRides, joinedRides } = useMemo(() => {
    const hosted = rides.filter(
      (ride) => userId !== null && getId(ride.creator) === userId,
    );
    const hostedIds = new Set(hosted.map((ride) => getId(ride._id)));
    const joined = rides.filter(
      (ride) =>
        userId !== null &&
        !hostedIds.has(getId(ride._id)) &&
        (ride.passengers || []).some(
          (passenger) => getId(passenger) === userId,
        ),
    );

    return { hostedRides: hosted, joinedRides: joined };
  }, [rides, userId]);

  const performRideAction = async (
    rideId,
    action,
    successMessage,
    failureMessage,
    removeRide = false,
  ) => {
    setBusyRideId(rideId);
    setError('');
    setSuccess('');

    try {
      const response = await action(rideId);

      if (removeRide) {
        setRides((currentRides) =>
          currentRides.filter(
            (ride) => String(ride._id) !== String(rideId),
          ),
        );
      } else {
        const updatedRide = getUpdatedRide(response);
        if (updatedRide) {
          setRides((currentRides) =>
            currentRides.map((ride) =>
              String(ride._id) === String(rideId) ? updatedRide : ride,
            ),
          );
        } else {
          await loadRides();
        }
      }
      setSuccess(successMessage);
      return true;
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          requestError.message ||
          failureMessage,
      );
      return false;
    } finally {
      setBusyRideId(null);
    }
  };

  const performRequestAction = async (
    rideId,
    requestId,
    action,
    successMessage,
    failureMessage,
  ) => {
    setBusyRequestId(requestId);
    setError('');
    setSuccess('');

    try {
      const response = await action(rideId, requestId);
      const updatedRide = getUpdatedRide(response);
      if (updatedRide) {
        setRides((currentRides) =>
          currentRides.map((ride) =>
            String(ride._id) === String(rideId) ? updatedRide : ride,
          ),
        );
      } else {
        await loadRides();
      }
      setSuccess(successMessage);
      return true;
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          requestError.message ||
          failureMessage,
      );
      return false;
    } finally {
      setBusyRequestId(null);
    }
  };

  const activeRides = activeTab === 'hosted' ? hostedRides : joinedRides;

  return (
    <main className="dashboard">
      <section className="rides-section" aria-labelledby="my-trips-title">
        <div className="rides-heading">
          <div>
            <p className="eyebrow">Your ride history</p>
            <h2 id="my-trips-title">My Trips</h2>
          </div>
        </div>

        <div className="status-filters" role="tablist" aria-label="My trips">
          <button
            aria-controls="my-trips-panel"
            aria-selected={activeTab === 'hosted'}
            className={`status-filter${activeTab === 'hosted' ? ' active' : ''}`}
            id="hosted-rides-tab"
            onClick={() => setActiveTab('hosted')}
            role="tab"
            type="button"
          >
            Hosted Rides <span className="ride-count">{hostedRides.length}</span>
          </button>
          <button
            aria-controls="my-trips-panel"
            aria-selected={activeTab === 'joined'}
            className={`status-filter${activeTab === 'joined' ? ' active' : ''}`}
            id="joined-rides-tab"
            onClick={() => setActiveTab('joined')}
            role="tab"
            type="button"
          >
            Joined Rides <span className="ride-count">{joinedRides.length}</span>
          </button>
        </div>

        {error && (
          <div className="inline-error" role="alert">
            {error}
          </div>
        )}
        {success && (
          <p className="ride-count" role="status" aria-live="polite">
            {success}
          </p>
        )}

        <div
          aria-labelledby={
            activeTab === 'hosted' ? 'hosted-rides-tab' : 'joined-rides-tab'
          }
          className="my-trips-panel"
          id="my-trips-panel"
          role="tabpanel"
        >
          {loading ? (
            <div className="empty-state" role="status" aria-live="polite">
              Loading your rides…
            </div>
          ) : activeRides.length > 0 ? (
            <div className="ride-grid">
              {activeRides.map((ride) => (
                <div
                  className="hosted-ride-item"
                  key={ride._id}
                >
                  <RideCard
                    busyRideId={busyRideId}
                    currentUser={user}
                    onComplete={
                      activeTab === 'hosted'
                        ? (rideId) =>
                            performRideAction(
                              rideId,
                              completeRide,
                              'Ride marked as completed.',
                              'Failed to complete ride.',
                            )
                        : undefined
                    }
                    onDelete={
                      activeTab === 'hosted'
                        ? (rideId) =>
                            performRideAction(
                              rideId,
                              deleteRide,
                              'Ride deleted successfully.',
                              'Failed to delete ride.',
                              true,
                            )
                        : undefined
                    }
                    onLeave={
                      activeTab === 'joined'
                        ? (rideId) =>
                            performRideAction(
                              rideId,
                              leaveRide,
                              'You left the ride successfully.',
                              'Failed to leave ride.',
                            )
                        : undefined
                    }
                    ride={ride}
                  />
                  {activeTab === 'hosted' && (
                    <RequestList
                      busyRequestId={busyRequestId}
                      onApprove={(rideId, requestId) =>
                        performRequestAction(
                          rideId,
                          requestId,
                          approveJoinRequest,
                          'Join request approved.',
                          'Failed to approve join request.',
                        )
                      }
                      onDecline={(rideId, requestId) =>
                        performRequestAction(
                          rideId,
                          requestId,
                          declineJoinRequest,
                          'Join request declined.',
                          'Failed to decline join request.',
                        )
                      }
                      ride={ride}
                    />
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <span className="empty-icon" aria-hidden="true">
                ⌁
              </span>
              <h3>
                {activeTab === 'hosted'
                  ? "You haven't posted any rides yet"
                  : "You haven't joined any rides yet"}
              </h3>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

export default MyTrips;
