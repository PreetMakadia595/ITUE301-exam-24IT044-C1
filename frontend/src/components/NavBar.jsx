import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { customer, token, role, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to={token ? (role === 'agent' ? '/agent' : '/my-parcels') : '/'} className="brand">
          <span className="brand-mark" aria-hidden="true">
            &#128230;
          </span>
          <span>SwiftParcel</span>
          <span className="brand-tag">Courier</span>
        </Link>

        <nav className="nav-links">
          {!token && (
            <Link to="/" className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}>
              Login
            </Link>
          )}

          {token && role === 'customer' && (
            <>
              <Link
                to="/book"
                className={`nav-link ${location.pathname === '/book' ? 'active' : ''}`}
              >
                Book Parcel
              </Link>
              <Link
                to="/my-parcels"
                className={`nav-link ${location.pathname === '/my-parcels' ? 'active' : ''}`}
              >
                My Parcels
              </Link>
            </>
          )}

          {token && role === 'agent' && (
            <Link
              to="/agent"
              className={`nav-link ${location.pathname === '/agent' ? 'active' : ''}`}
            >
              Agent Panel
            </Link>
          )}
        </nav>

        {token && (
          <div className="nav-user">
            <span>{customer?.name || customer?.email}</span>
            {role && <span className="role-chip">{role}</span>}
            <button type="button" className="btn btn-outline" onClick={handleLogout}>
              Logout
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
