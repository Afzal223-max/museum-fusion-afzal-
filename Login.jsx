import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ADMIN_CREDENTIALS } from '../utils/adminConfig'
import { saveUser } from '../utils/cloud'
import { logActivity } from '../utils/logger'
import './Auth.css'

function Login({ onLogin }) {
  const [formData, setFormData] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const handleSubmit = (e) => {
    e.preventDefault()
    setError('')

    // Check admin login first
    const emailLower = formData.email.toLowerCase()
    const password = formData.password
    
    if (
      (emailLower === ADMIN_CREDENTIALS.email.toLowerCase() || 
       formData.email.toUpperCase() === ADMIN_CREDENTIALS.username) &&
      password === ADMIN_CREDENTIALS.password
    ) {
      const adminUser = {
        id: 'admin',
        name: 'Admin AFZAL',
        email: ADMIN_CREDENTIALS.email,
        username: ADMIN_CREDENTIALS.username,
        isAdmin: true,
        role: 'admin'
      }
      onLogin(adminUser)
      logActivity('admin', 'Admin AFZAL', 'LOGIN', 'Admin logged in')
      navigate('/admin/dashboard')
      return
    }

    // Regular user login
    const maintenanceMode = localStorage.getItem('maintenanceMode') === 'true'
    if (maintenanceMode) {
      setError('System is currently under maintenance. Please try again later.')
      return
    }

    const users = JSON.parse(localStorage.getItem('users') || '[]')
    const user = users.find(u => 
      u.email.toLowerCase() === emailLower && 
      u.password === password
    )

    if (user) {
      if (user.blocked) {
        if (user.suspensionEnd) {
          const end = new Date(user.suspensionEnd)
          if (new Date() < end) {
            setError(`Account suspended until ${end.toLocaleString()}`)
            return
          } else {
            // Suspension expired, auto-unblock
            const users = JSON.parse(localStorage.getItem('users') || '[]')
            const updatedUsers = users.map(u => u.id === user.id ? { ...u, blocked: false, suspensionEnd: null } : u)
            localStorage.setItem('users', JSON.stringify(updatedUsers))
            
            const blocked = JSON.parse(localStorage.getItem('blockedUsers') || '[]')
            const updatedBlocked = blocked.filter(id => id !== user.id)
            localStorage.setItem('blockedUsers', JSON.stringify(updatedBlocked))
            
            user.blocked = false
            user.suspensionEnd = null
            logActivity('system', 'System', 'AUTO_UNBLOCK', `Auto-unblocked user: ${user.email}`)
          }
        } else {
          setError('Your account has been permanently blocked. Contact admin.')
          return
        }
      }

      onLogin({ ...user, password: undefined, isAdmin: false })
      try { saveUser(user) } catch {}
      logActivity(user.id, user.name, 'LOGIN', 'User logged in')
      navigate('/dashboard')
    } else {
      setError('Invalid email or password')
    }
  }

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h2>Login</h2>
        {error && <div className="error-message">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              required
            />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              required
            />
          </div>
          <button type="submit" className="btn-submit">Login</button>
        </form>
        <p className="auth-link">
          Don't have an account? <Link to="/register">Sign up</Link>
        </p>
        <p className="auth-link">
          <Link to="/admin/login">Admin Login</Link>
        </p>
      </div>
    </div>
  )
}

export default Login
