import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function AuthPage() {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const [isRegister, setIsRegister] = useState(false);
  const [form, setForm] = useState({ name: '', phone: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      if (isRegister) {
        await register({
          name: form.name.trim(),
          phone: form.phone.trim(),
          password: form.password,
        });
      } else {
        await login({ phone: form.phone.trim(), password: form.password });
      }
      navigate('/');
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Authentication failed. Please check your details.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const toggleMode = () => {
    setIsRegister((current) => !current);
    setError('');
  };

  return (
    <main className="auth-page">
      <section className="auth-card" aria-labelledby="auth-title">
        <Link className="brand" to="/" aria-label="RideMate home">
          <span className="brand-mark">R</span>
          <span>RideMate</span>
        </Link>
        <p className="eyebrow">Better rides, together</p>
        <h1 id="auth-title">
          {isRegister ? 'Create your account' : 'Find your next ride'}
        </h1>
        <p className="auth-description">
          {isRegister
            ? 'Join the community and make every trip easier.'
            : 'Sign in to share a ride or find a seat going your way.'}
        </p>

        <form className="form-stack" onSubmit={handleSubmit}>
          {isRegister && (
            <label>
              Full name
              <input
                autoComplete="name"
                disabled={submitting}
                maxLength={60}
                name="name"
                onChange={handleChange}
                placeholder="Your name"
                required
                value={form.name}
              />
            </label>
          )}
          <label>
            Phone number
            <input
              autoComplete="tel"
              disabled={submitting}
              inputMode="numeric"
              maxLength={10}
              name="phone"
              onChange={handleChange}
              pattern="[6-9][0-9]{9}"
              placeholder="10-digit mobile number"
              required
              type="tel"
              value={form.phone}
            />
          </label>
          <label>
            Password
            <input
              autoComplete={isRegister ? 'new-password' : 'current-password'}
              disabled={submitting}
              minLength={6}
              name="password"
              onChange={handleChange}
              placeholder="At least 6 characters"
              required
              type="password"
              value={form.password}
            />
          </label>
          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
          <button
            className="button button-primary button-wide"
            disabled={submitting}
            type="submit"
          >
            {submitting
              ? isRegister
                ? 'Creating account...'
                : 'Signing in...'
              : isRegister
                ? 'Create account'
                : 'Sign in'}
          </button>
        </form>

        <p className="auth-switch">
          {isRegister ? 'Already have an account?' : 'New to RideMate?'}{' '}
          <button
            className="text-button"
            disabled={submitting}
            onClick={toggleMode}
            type="button"
          >
            {isRegister ? 'Sign in' : 'Create an account'}
          </button>
        </p>
      </section>
      <aside className="auth-aside">
        <span className="aside-kicker">The journey is better shared</span>
        <h2>One ride can bring us all a little closer.</h2>
        <p>Find people heading your way and make the most of every trip.</p>
        <div className="route-art" aria-hidden="true">
          <span className="route-dot route-dot-start" />
          <span className="route-line" />
          <span className="route-dot route-dot-end" />
          <span className="route-car">↗</span>
        </div>
      </aside>
    </main>
  );
}

export default AuthPage;
