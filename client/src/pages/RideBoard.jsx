import { useCallback, useEffect, useMemo, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  deleteRide,
  getRides,
  joinRide,
  leaveRide,
} from '../services/api';
import RideCard from '../components/RideCard';

const rideStatuses = ['open', 'full', 'completed', 'cancelled'];

const getRideList = (response) => {
  const data = response.data?.data ?? response.data;
  return data?.rides ?? [];
};

const getResponseRide = (response) => {
  const data = response.data?.data ?? response.data;
  return data?.ride;
};

function RideBoard({ refreshTrigger }) {
  const { user } = useAuth();
  const [rides, setRides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyRideId, setBusyRideId] = useState(null);
  const [pickupFilter, setPickupFilter] = useState('');
  const [destinationFilter, setDestinationFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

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
          'Failed to load rides.',
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(loadRides, 0);
    return () => window.clearTimeout(timer);
  }, [loadRides, refreshTrigger]);

  const filteredRides = useMemo(() => {
    const pickupQuery = pickupFilter.trim().toLowerCase();
    const destinationQuery = destinationFilter.trim().toLowerCase();

    return rides.filter((ride) => {
      const pickup = String(ride.origin ?? ride.pickup ?? '').toLowerCase();
      const destination = String(ride.destination ?? '').toLowerCase();

      return (
        pickup.includes(pickupQuery) &&
        destination.includes(destinationQuery) &&
        (statusFilter === 'all' || ride.status === statusFilter)
      );
    });
  }, [rides, pickupFilter, destinationFilter, statusFilter]);

  const hasActiveFilters =
    pickupFilter.trim() !== '' ||
    destinationFilter.trim() !== '' ||
    statusFilter !== 'all';

  const resetFilters = () => {
    setPickupFilter('');
    setDestinationFilter('');
    setStatusFilter('all');
  };

  const performRideAction = async (rideId, action, failureMessage) => {
    setBusyRideId(rideId);
    setError('');

    try {
      const response = await action(rideId);

      if (action === deleteRide) {
        setRides((currentRides) =>
          currentRides.filter(
            (ride) => String(ride._id) !== String(rideId),
          ),
        );
        return;
      }

      const updatedRide = getResponseRide(response);
      if (updatedRide) {
        setRides((currentRides) =>
          currentRides.map((ride) =>
            String(ride._id) === String(rideId) ? updatedRide : ride,
          ),
        );
      } else {
        await loadRides();
      }
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          requestError.message ||
          failureMessage,
      );
    } finally {
      setBusyRideId(null);
    }
  };

  return (
    <main className="dashboard">
      <section className="rides-section" aria-labelledby="rides-title">
        <div className="rides-heading">
          <div>
            <p className="eyebrow">Made for the way you travel</p>
            <h2 id="rides-title">Ride Board</h2>
          </div>
          <span className="ride-count">
            {loading ? 'Loading…' : `${filteredRides.length} rides`}
          </span>
        </div>

        <div className="filters">
          <label className="filter-field">
            <span className="sr-only">Filter by pickup hub</span>
            <input
              onChange={(event) => setPickupFilter(event.target.value)}
              placeholder="Pickup Hub"
              value={pickupFilter}
            />
          </label>
          <label className="filter-field">
            <span className="sr-only">Filter by destination</span>
            <input
              onChange={(event) => setDestinationFilter(event.target.value)}
              placeholder="Destination"
              value={destinationFilter}
            />
          </label>
          <label className="filter-field">
            <span className="sr-only">Filter by status</span>
            <select
              onChange={(event) => setStatusFilter(event.target.value)}
              value={statusFilter}
            >
              <option value="all">All statuses</option>
              {rideStatuses.map((status) => (
                <option key={status} value={status}>
                  {status.charAt(0).toUpperCase() + status.slice(1)}
                </option>
              ))}
            </select>
          </label>
          {hasActiveFilters && (
            <button
              className="button button-secondary"
              onClick={resetFilters}
              type="button"
            >
              Reset Filters
            </button>
          )}
        </div>

        {error && (
          <div className="inline-error" role="alert">
            {error}
          </div>
        )}

        {loading ? (
          <div className="empty-state" role="status" aria-live="polite">
            Loading rides…
          </div>
        ) : filteredRides.length > 0 ? (
          <div className="ride-grid">
            {filteredRides.map((ride) => (
              <RideCard
                busyRideId={busyRideId}
                currentUser={user}
                key={ride._id}
                onDelete={(rideId) =>
                  performRideAction(rideId, deleteRide, 'Failed to delete ride.')
                }
                onJoin={(rideId) =>
                  performRideAction(rideId, joinRide, 'Failed to join ride.')
                }
                onLeave={(rideId) =>
                  performRideAction(rideId, leaveRide, 'Failed to leave ride.')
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
            <h3>{hasActiveFilters ? 'No matching rides found' : 'No rides yet'}</h3>
            <p>
              {hasActiveFilters
                ? 'Try adjusting your filters to find a ride.'
                : 'Check back soon for rides going your way.'}
            </p>
            {hasActiveFilters && (
              <button
                className="button button-primary"
                onClick={resetFilters}
                type="button"
              >
                Reset Filters
              </button>
            )}
          </div>
        )}
      </section>
    </main>
  );
}

export default RideBoard;
