import { useCallback, useEffect, useMemo, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { deleteRide, getRides, leaveRide } from '../services/api';
import RideCard from '../components/RideCard';

const rideStatuses = ['open', 'full', 'completed', 'cancelled'];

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
  const [activeTab, setActiveTab] = useState('hosted');
  const userId = getId(user);

  const loadRides = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const responses = await Promise.all(
        rideStatuses.map((status) => getRides({ status })),
      );
      const fetchedRides = responses.flatMap(getRideList);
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

  const performRideAction = async (rideId, actionType) => {
    setBusyRideId(rideId);
    setError('');
    setSuccess('');

    try {
      const response =
        actionType === 'delete'
          ? await deleteRide(rideId)
          : await leaveRide(rideId);

      if (actionType === 'delete') {
        setRides((currentRides) =>
          currentRides.filter(
            (ride) => String(ride._id) !== String(rideId),
          ),
        );
        setSuccess('Ride deleted successfully.');
      } else {
        const updatedRide = getUpdatedRide(response);
        setRides((currentRides) =>
          updatedRide
            ? currentRides.map((ride) =>
                String(ride._id) === String(rideId) ? updatedRide : ride,
              )
            : currentRides.filter(
                (ride) => String(ride._id) !== String(rideId),
              ),
        );
        setSuccess('You left the ride successfully.');
      }
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          requestError.message ||
          (actionType === 'delete'
            ? 'Failed to delete ride.'
            : 'Failed to leave ride.'),
      );
    } finally {
      setBusyRideId(null);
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
                <RideCard
                  busyRideId={busyRideId}
                  currentUser={user}
                  key={ride._id}
                  onDelete={
                    activeTab === 'hosted'
                      ? (rideId) => performRideAction(rideId, 'delete')
                      : undefined
                  }
                  onLeave={
                    activeTab === 'joined'
                      ? (rideId) => performRideAction(rideId, 'leave')
                      : undefined
                  }
                  ride={ride}
                />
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
