import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

// Helper so the link for the page you are on is highlighted.
function navClass({ isActive }) {
  return isActive ? 'nav-link active' : 'nav-link';
}

function NavBar() {
  const { customer, role, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/');
  }

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <Link to="/">SwiftParcel</Link>
      </div>

      <div className="navbar-links">
        {customer && (
          <NavLink to="/dashboard" className={navClass}>
            Dashboard
          </NavLink>
        )}

        {customer && role === 'customer' && (
          <>
            <NavLink to="/book" className={navClass}>
              Book Parcel
            </NavLink>
            <NavLink to="/my-parcels" className={navClass}>
              My Parcels
            </NavLink>
          </>
        )}

        {customer && (role === 'agent' || role === 'admin') && (
          <NavLink to="/agent" className={navClass}>
            Agent Panel
          </NavLink>
        )}

        {customer && (
          <NavLink to="/account" className={navClass}>
            Account
          </NavLink>
        )}

        {customer ? (
          <>
            <span className="navbar-user">Hi, {customer.name}</span>
            <button className="btn btn-outline btn-small" onClick={handleLogout}>
              Logout
            </button>
          </>
        ) : (
          <NavLink to="/" className={navClass}>
            Login
          </NavLink>
        )}
      </div>
    </nav>
  );
}

export default NavBar;
