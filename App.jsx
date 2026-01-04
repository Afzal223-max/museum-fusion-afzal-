import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { useState, useEffect } from 'react'
import Navbar from './components/Navbar'
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import Museums from './pages/Museums'
import MuseumDetail from './pages/MuseumDetail'
import Dashboard from './pages/Dashboard'
import Quiz from './pages/Quiz'
import CertificateGenerator from './pages/CertificateGenerator'
import LocationMap from './pages/LocationMap'
import AdminLogin from './pages/AdminLogin'
import AdminDashboard from './pages/AdminDashboard'
import LeadershipBoard from './pages/LeadershipBoard'
import Groups from './pages/Groups'
import GroupChat from './pages/GroupChat'
import Weather from './pages/Weather'
import AQI from './pages/AQI'
import Complaint from './pages/Complaint'
import Footer from './components/Footer'
import ChatBox from './components/ChatBox'
import AnimatedNotice from './components/AnimatedNotice'
import { isAdmin } from './utils/adminConfig'
import './App.css'

function App() {
  const [user, setUser] = useState(null)

  useEffect(() => {
    const storedUser = localStorage.getItem('currentUser')
    if (storedUser) {
      setUser(JSON.parse(storedUser))
    }
  }, [])

  const handleLogin = (userData) => {
    setUser(userData)
    localStorage.setItem('currentUser', JSON.stringify(userData))
  }

  const handleAdminLogin = (adminData) => {
    setUser(adminData)
    localStorage.setItem('currentUser', JSON.stringify(adminData))
  }

  const handleLogout = () => {
    setUser(null)
    localStorage.removeItem('currentUser')
  }

  return (
    <Router>
      <div className="app">
        <Navbar user={user} onLogout={handleLogout} />
        <AnimatedNotice />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route 
            path="/login" 
            element={user ? <Navigate to="/dashboard" /> : <Login onLogin={handleLogin} />} 
          />
          <Route 
            path="/register" 
            element={user ? <Navigate to="/dashboard" /> : <Register onLogin={handleLogin} />} 
          />
          <Route path="/museums" element={<Museums user={user} />} />
          <Route path="/museums/:id" element={<MuseumDetail user={user} />} />
          <Route 
            path="/dashboard" 
            element={user ? <Dashboard user={user} /> : <Navigate to="/login" />} 
          />
          <Route 
            path="/quiz" 
            element={user ? <Quiz user={user} /> : <Navigate to="/login" />} 
          />
          <Route 
            path="/certificates" 
            element={user ? <CertificateGenerator user={user} /> : <Navigate to="/login" />} 
          />
          <Route path="/locations" element={<LocationMap user={user} />} />
          <Route path="/weather" element={<Weather />} />
          <Route path="/aqi" element={<AQI />} />
          <Route path="/complaint" element={<Complaint />} />
          <Route 
            path="/admin/login" 
            element={user && isAdmin(user) ? <Navigate to="/admin/dashboard" /> : <AdminLogin onAdminLogin={handleAdminLogin} />} 
          />
          <Route 
            path="/admin/dashboard" 
            element={user && isAdmin(user) ? <AdminDashboard admin={user} user={user} /> : <Navigate to="/admin/login" />} 
          />
          <Route path="/leadership" element={<LeadershipBoard user={user} />} />
          <Route 
            path="/groups" 
            element={user ? <Groups user={user} /> : <Navigate to="/login" />} 
          />
          <Route 
            path="/groups/:id" 
            element={user ? <GroupChat user={user} /> : <Navigate to="/login" />} 
          />
        </Routes>
        <Footer />
        <ChatBox user={user} />
      </div>
    </Router>
  )
}

export default App

