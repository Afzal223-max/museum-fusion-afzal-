import { Link } from 'react-router-dom'
import { isAdmin } from '../utils/adminConfig'
import './Navbar.css'

function Navbar({ user, onLogout }) {
  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-logo">
          🏛️ MUSEUM FUSION (MADE BY AFZAL)
        </Link>
        <div className="navbar-menu">
          <Link to="/" className="navbar-link">Home</Link>
          <Link to="/museums" className="navbar-link">Museums</Link>
          <Link to="/locations" className="navbar-link">Locations</Link>
          <Link to="/weather" className="navbar-link">Weather</Link>
          <Link to="/aqi" className="navbar-link">AQI</Link>
          <Link to="/complaint" className="navbar-link">Complaint</Link>
          {user ? (
            <>
              {isAdmin(user) && (
                <Link to="/admin/dashboard" className="navbar-link admin-link">👑 Admin</Link>
              )}
              {!isAdmin(user) && (
                <>
                  <Link to="/dashboard" className="navbar-link">Dashboard</Link>
                  <Link to="/quiz" className="navbar-link">Quiz</Link>
                  <Link to="/certificates" className="navbar-link">Certificates</Link>
                </>
              )}
              <Link to="/leadership" className="navbar-link">🏆 Leaderboard</Link>
              <Link to="/groups" className="navbar-link">👥 Groups</Link>
              <span className="navbar-user">Welcome, {user.name}</span>
              <button onClick={onLogout} className="navbar-button">Logout</button>
            </>
          ) : (
            <>
              <Link to="/login" className="navbar-link">Login</Link>
              <Link to="/register" className="navbar-button">Sign Up</Link>
              <Link to="/admin/login" className="navbar-link">Admin</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  )
}

export default Navbar
