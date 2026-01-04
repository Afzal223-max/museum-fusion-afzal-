import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { logActivity } from '../utils/logger'
import './Auth.css'

function AdminLogin({ onAdminLogin }) {
  const [formData, setFormData] = useState({ username: '', email: '', password: '' })
  const [error, setError] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    const storedGradient = localStorage.getItem('adminBgGradient')
    if (storedGradient) {
      document.body.style.background = storedGradient
    }
    return () => {
      document.body.style.background = ''
    }
  }, [])

  const handleSubmit = (e) => {
    e.preventDefault()
    setError('')

    // Check admin credentials
    if (
      formData.username.toUpperCase() === 'AFZAL' &&
      formData.email.toLowerCase() === 'adminafza22@gmail.com' &&
      formData.password === 'ADMIN1234'
    ) {
      const adminData = {
        username: 'AFZAL',
        email: 'adminafza22@gmail.com',
        role: 'admin',
        isAdmin: true
      }
      onAdminLogin(adminData)
      logActivity('admin', 'Admin AFZAL', 'LOGIN', 'Admin logged in via Admin Portal')
      navigate('/admin/dashboard')
    } else {
      setError('Invalid admin credentials')
    }
  }

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h2>🔐 Admin Login</h2>
        {error && <div className="error-message">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Username</label>
            <input
              type="text"
              value={formData.username}
              onChange={(e) => setFormData({ ...formData, username: e.target.value })}
              required
              placeholder="Enter admin username"
            />
          </div>
          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              required
              placeholder="Enter admin email"
            />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              required
              placeholder="Enter admin password"
            />
          </div>
          <button type="submit" className="btn-submit">Login as Admin</button>
        </form>
        <p className="auth-link">
          <a href="/login">Regular User Login</a>
        </p>
      </div>
    </div>
  )
}

export default AdminLogin

