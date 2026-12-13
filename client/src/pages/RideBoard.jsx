import { useCallback, useEffect, useMemo, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  approveJoinRequest,
  completeRide,
  declineJoinRequest,
  deleteRide,
  getRides,
  joinRide,
  leaveRide,
} from '../services/api';
import RideCard from '../components/RideCard';
import RequestList from '../components/RequestList';

const rideStatuses = ['open', 'full', 'completed', 'cancelled'];

const quickFilterOptions = [
  { id: 'all', label: 'All Rides' },
  { id: 'Auto', label: 'Auto' },
  { id: 'Cab', label: 'Cab' },
  { id: 'Female', label: 'Female Host' },
];

const getRideList = (response) => {
  const data = response.data?.data ?? response.data;
  return data?.rides ?? [];
};

const getResponseRide = (response) => {
  const data = response.data?.data ?? response.data;
  return data?.ride;
};

const getId = (value) => {
  if (value === null || value === undefined) return null;
  const id = typeof value === 'object' ? value._id ?? value.id : value;
  return id === null || id === undefined ? null : String(id);
};

function RideBoard({ refreshTrigger }) {
  const { user } = useAuth();
  const [rides, setRides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [busyRideId, setBusyRideId] = useState(null);
  const [busyRequestId, setBusyRequestId] = useState(null);
  const [pickupFilter, setPickupFilter] = useState('');
  const [destinationFilter, setDestinationFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('open');
  const [quickFilter, setQuickFilter] = useState('all');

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

      const matchesQuickFilter =
        quickFilter === 'all' ||
        (quickFilter === 'Auto' && ride.vehicleType === 'Auto') ||
        (quickFilter === 'Cab' && ride.vehicleType === 'Cab') ||
        (quickFilter === 'Female' && ride.hostGender === 'Female');

      return (
        pickup.includes(pickupQuery) &&
        destination.includes(destinationQuery) &&
        (statusFilter === 'all' || ride.status === statusFilter) &&
        matchesQuickFilter
      );
    });
  }, [rides, pickupFilter, destinationFilter, statusFilter, quickFilter]);

  const hasActiveFilters =
    pickupFilter.trim() !== '' ||
    destinationFilter.trim() !== '' ||
    statusFilter !== 'open' ||
    quickFilter !== 'all';

  const resetFilters = () => {
    setPickupFilter('');
    setDestinationFilter('');
    setStatusFilter('open');
    setQuickFilter('all');
  };

  const performRideAction = async (
    rideId,
    action,
    failureMessage,
    successMessage,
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
    failureMessage,
    successMessage,
  ) => {
    setBusyRequestId(requestId);
    setError('');
    setSuccess('');

    try {
      const response = await action(rideId, requestId);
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

  const handleJoin = (rideId, joinData) =>
    performRideAction(
      rideId,
      (id) => joinRide(id, joinData),
      'Failed to send join request.',
      'Join request sent to the host.',
    );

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

        <div
          className="filters"
          role="group"
          aria-label="Quick vehicle and safety filters"
        >
          {quickFilterOptions.map((pill) => (
            <button
              key={pill.id}
              aria-pressed={quickFilter === pill.id}
              className={`button ${
                quickFilter === pill.id ? 'button-primary' : 'button-secondary'
              }`}
              onClick={() => setQuickFilter(pill.id)}
              type="button"
            >
              {pill.label}
            </button>
          ))}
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

        {loading ? (
          <div className="empty-state" role="status" aria-live="polite">
            Loading rides…
          </div>
        ) : filteredRides.length > 0 ? (
          <div className="ride-grid">
            {filteredRides.map((ride) => {
              const currentUserId = getId(user);
              const isHost =
                currentUserId !== null &&
                getId(ride.creator) === currentUserId;
              return (
                <div
                  className={isHost ? 'hosted-ride-item' : undefined}
                  key={ride._id}
                >
                  <RideCard
                    busyRideId={busyRideId}
                    currentUser={user}
                    onComplete={(rideId) =>
                      performRideAction(
                        rideId,
                        completeRide,
                        'Failed to complete ride.',
                        'Ride marked as completed.',
                      )
                    }
                    onDelete={(rideId) =>
                      performRideAction(
                        rideId,
                        deleteRide,
                        'Failed to delete ride.',
                        'Ride deleted successfully.',
                        true,
                      )
                    }
                    onJoin={handleJoin}
                    onLeave={(rideId) =>
                      performRideAction(
                        rideId,
                        leaveRide,
                        'Failed to leave ride.',
                        'You left the ride successfully.',
                      )
                    }
                    ride={ride}
                  />
                  {isHost && (
                    <RequestList
                      busyRequestId={busyRequestId}
                      onApprove={(rideId, requestId) =>
                        performRequestAction(
                          rideId,
                          requestId,
                          approveJoinRequest,
                          'Failed to approve join request.',
                          'Join request approved.',
                        )
                      }
                      onDecline={(rideId, requestId) =>
                        performRequestAction(
                          rideId,
                          requestId,
                          declineJoinRequest,
                          'Failed to decline join request.',
                          'Join request declined.',
                        )
                      }
                      ride={ride}
                    />
                  )}
                </div>
              );
            })}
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