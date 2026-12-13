import { useEffect, useState } from 'react';
import { createRide } from '../services/api';

const initialForm = {
  origin: '',
  destination: '',
  departureTime: '',
  totalSeats: '3',
  totalFare: '',
  notes: '',
};

function CreateRideModal({ isOpen, onClose, onRideCreated }) {
  const [form, setForm] = useState(initialForm);
  const [vehicleType, setVehicleType] = useState('Auto');
  const [hostGender, setHostGender] = useState('Male');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const totalFare = Number(form.totalFare);
  const totalSeats = Number(form.totalSeats);
  const hasValidFare =
    form.totalFare !== '' &&
    Number.isFinite(totalFare) &&
    totalFare > 0 &&
    Number.isFinite(totalSeats) &&
    totalSeats > 0;
  const farePerSeat = hasValidFare ? Math.ceil(totalFare / totalSeats) : null;

  const handleChange = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSubmitting(true);

    let response;
    try {
      response = await createRide({
        origin: form.origin.trim(),
        destination: form.destination.trim(),
        departureTime: new Date(form.departureTime).toISOString(),
        vehicleType,
        hostGender,
        totalSeats,
        farePerSeat,
        notes: form.notes.trim(),
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to post ride.');
      return;
    } finally {
      setSubmitting(false);
    }

    const data = response.data?.data ?? response.data;
    setForm(initialForm);
    setVehicleType('Auto');
    setHostGender('Male');
    onRideCreated?.(data?.ride);
    onClose();
  };

  return (
    <div
      className="ride-modal-backdrop"
      onClick={onClose}
      role="presentation"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1000,
        display: 'grid',
        placeItems: 'center',
        overflowY: 'auto',
        padding: 20,
        background: 'rgb(15 35 28 / 58%)',
      }}
    >
      <section
        aria-labelledby="create-ride-title"
        aria-modal="true"
        className="ride-form-card"
        onClick={(event) => event.stopPropagation()}
        role="dialog"
        style={{
          width: 'min(100%, 760px)',
          maxHeight: 'calc(100vh - 40px)',
          overflowY: 'auto',
          margin: 0,
        }}
      >
        <div className="section-heading">
          <div>
            <p className="eyebrow">Share a seat</p>
            <h2 id="create-ride-title">Post a {vehicleType} ride</h2>
          </div>
          <button
            aria-label="Close ride form"
            className="icon-button"
            onClick={onClose}
            type="button"
          >
            ×
          </button>
        </div>
        <form className="ride-form" onSubmit={handleSubmit}>
          <div
            aria-label="Vehicle type"
            className="status-filters field-full"
            role="group"
          >
            {['Auto', 'Cab'].map((type) => (
              <button
                aria-pressed={vehicleType === type}
                className={`status-filter${vehicleType === type ? ' active' : ''}`}
                disabled={submitting}
                key={type}
                onClick={() => setVehicleType(type)}
                type="button"
              >
                {type}
              </button>
            ))}
          </div>
          <div className="gender-field field-full">
            <span className="field-label">Your Gender</span>
            <div aria-label="Your gender" className="gender-toggle" role="group">
              {['Male', 'Female'].map((gender) => (
                <button
                  aria-pressed={hostGender === gender}
                  className={`gender-toggle-button${hostGender === gender ? ' active' : ''}`}
                  disabled={submitting}
                  key={gender}
                  onClick={() => setHostGender(gender)}
                  type="button"
                >
                  {gender}
                </button>
              ))}
            </div>
          </div>
          <label>
            Pickup Hub
            <input
              autoComplete="address-level2"
              disabled={submitting}
              maxLength={100}
              name="origin"
              onChange={handleChange}
              placeholder="Starting point"
              required
              value={form.origin}
            />
          </label>
          <label>
            Destination
            <input
              disabled={submitting}
              maxLength={100}
              name="destination"
              onChange={handleChange}
              placeholder="Where are you headed?"
              required
              value={form.destination}
            />
          </label>
          <label>
            Departure Date &amp; Time
            <input
              disabled={submitting}
              min={new Date().toISOString().slice(0, 16)}
              name="departureTime"
              onChange={handleChange}
              required
              type="datetime-local"
              value={form.departureTime}
            />
          </label>
          <label>
            Total Seats
            <input
              disabled={submitting}
              max="6"
              min="1"
              name="totalSeats"
              onChange={handleChange}
              required
              type="number"
              value={form.totalSeats}
            />
          </label>
          <label>
            Total {vehicleType} Fare (₹)
            <input
              disabled={submitting}
              min="1"
              name="totalFare"
              onChange={handleChange}
              placeholder="Total fare for the ride"
              required
              type="number"
              value={form.totalFare}
            />
          </label>
          {hasValidFare && (
            <div
              aria-live="polite"
              className="field-full"
              style={{
                padding: '14px 16px',
                border: '1px solid #d5e9dd',
                borderRadius: 12,
                color: '#0e604a',
                background: '#e8f4ee',
                fontWeight: 700,
              }}
            >
              Approx. fare per person: ₹{farePerSeat}
            </div>
          )}
          <label className="field-full">
            Notes <span className="optional-label">Optional</span>
            <textarea
              disabled={submitting}
              maxLength={200}
              name="notes"
              onChange={handleChange}
              placeholder="Add a landmark or anything riders should know"
              rows={3}
              value={form.notes}
            />
          </label>
          {error && (
            <p className="form-error field-full" role="alert">
              {error}
            </p>
          )}
          <div className="form-actions field-full">
            <button
              className="button button-secondary"
              disabled={submitting}
              onClick={onClose}
              type="button"
            >
              Cancel
            </button>
            <button
              className="button button-primary"
              disabled={submitting}
              type="submit"
            >
              {submitting ? 'Posting ride...' : 'Post ride'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

export default CreateRideModal;
