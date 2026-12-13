import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Navbar({ onOpenCreateModal }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/auth');
  };

  return (
    <header className="navbar">
      <Link className="navbar-brand" to="/">
        RideMate
      </Link>

      <nav className="navbar-links" aria-label="Main navigation">
        <NavLink to="/" end>
          Ride Board
        </NavLink>
        {user && <NavLink to="/my-trips">My Trips</NavLink>}
      </nav>

      <div className="navbar-actions">
        {user ? (
          <>
            <button
              className="btn-primary"
              type="button"
              onClick={() => onOpenCreateModal?.()}
            >
              + Post Ride
            </button>
            <span>{user.name}</span>
            <button className="btn-logout" type="button" onClick={handleLogout}>
              Logout
            </button>
          </>
        ) : (
          <Link to="/auth">Login / Sign Up</Link>
        )}
      </div>
    </header>
  );
}

export default Navbar;
