import { useState, useEffect, useRef } from 'react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from 'recharts'
import { Bell, Settings, Shield, Layout, Activity, Users, AlertTriangle, LogOut } from 'lucide-react'
import MuseumEditor from '../components/MuseumEditor'
import { getLogs, logActivity, clearLogs as clearSystemLogs } from '../utils/logger'
import { subscribeUsers, cloudEnabled } from '../utils/cloud'
import { museums } from '../data/museums'
import './AdminDashboard.css'

function AdminDashboard({ admin, user }) {
  const adminUser = admin || user
  const [users, setUsers] = useState([])
  const [notices, setNotices] = useState([])
  const [newNotice, setNewNotice] = useState({ title: '', message: '', priority: 'normal', targetUser: 'all' })
  const [activeTab, setActiveTab] = useState('overview')
  const [themeColor, setThemeColor] = useState('#667eea')
  const [bgGradient, setBgGradient] = useState('linear-gradient(135deg, #667eea 0%, #764ba2 100%)')
  const [cardStyle, setCardStyle] = useState('modern')
  const [newPage, setNewPage] = useState({ name: '', path: '', content: '' })
  const [chatOpen, setChatOpen] = useState(() => localStorage.getItem('globalChatOpen') !== 'false')
  const [maintenanceMode, setMaintenanceMode] = useState(() => localStorage.getItem('maintenanceMode') === 'true')
  const [publishedLeaderboard, setPublishedLeaderboard] = useState(() => JSON.parse(localStorage.getItem('publishedLeaderboard') || 'null'))
  const [complaints, setComplaints] = useState([])
  const [pendingReviews, setPendingReviews] = useState(() => JSON.parse(localStorage.getItem('pendingReviews') || '[]'))
  const [selectedReviews, setSelectedReviews] = useState([])
  const [groups, setGroups] = useState([])
  const [blockedUsers, setBlockedUsers] = useState(() => JSON.parse(localStorage.getItem('blockedUsers') || '[]'))
  const [activityLogs, setActivityLogs] = useState([])
  const [suspensionModal, setSuspensionModal] = useState({ show: false, userId: null, userName: '' })
  const [notifications, setNotifications] = useState([])
  const [showNotifications, setShowNotifications] = useState(false)
  const [activeUsersCount, setActiveUsersCount] = useState(12)
  const [dashboardLayout, setDashboardLayout] = useState(() => JSON.parse(localStorage.getItem('adminDashboardLayout') || '{"stats":true,"charts":true,"activity":true,"users":true}'))
  const [showSettings, setShowSettings] = useState(false)
  const [sessionTimer, setSessionTimer] = useState(0)
  const [dataCollectionEnabled, setDataCollectionEnabled] = useState(() => localStorage.getItem('dataCollectionEnabled') === 'true')
  const [dataCollectionFields, setDataCollectionFields] = useState(() => JSON.parse(localStorage.getItem('dataCollectionFields') || '[]'))
  const [collectedData, setCollectedData] = useState(() => JSON.parse(localStorage.getItem('collectedUserData') || '{}'))
  const fileInputRef = useRef(null)
  const [featuredMuseumId, setFeaturedMuseumId] = useState(() => localStorage.getItem('featuredMuseumId') || '')

  // Real-time simulation & Security
  useEffect(() => {
    const userInterval = setInterval(() => {
      setActiveUsersCount(prev => Math.max(0, prev + Math.floor(Math.random() * 5) - 2))
    }, 3000)

    const notifInterval = setInterval(() => {
      if (Math.random() > 0.8) {
        const msgs = ['New visitor detected', 'Server load normal', 'Database synced', 'New review posted', 'Security scan complete']
        const types = ['info', 'success', 'success', 'info', 'success']
        const idx = Math.floor(Math.random() * msgs.length)
        setNotifications(prev => [{
          id: Date.now(),
          message: msgs[idx],
          type: types[idx],
          time: new Date().toLocaleTimeString()
        }, ...prev].slice(0, 5))
      }
    }, 8000)

    const resetTimer = () => setSessionTimer(0)
    window.addEventListener('mousemove', resetTimer)
    window.addEventListener('keypress', resetTimer)
    const securityInterval = setInterval(() => {
      setSessionTimer(prev => {
        if (prev > 1800) { // 30 mins
           alert('Session timed out for security.')
           window.location.reload()
           return 0
        }
        return prev + 1
      })
    }, 1000)

    return () => {
      clearInterval(userInterval)
      clearInterval(notifInterval)
      clearInterval(securityInterval)
      window.removeEventListener('mousemove', resetTimer)
      window.removeEventListener('keypress', resetTimer)
    }
  }, [])

  useEffect(() => {
    loadUsers()
    loadNotices()
    loadTheme()
    loadComplaints()
    loadGroups()
    loadLogs()
    
    const cl = localStorage.getItem('globalChatOpen')
    setChatOpen(cl !== 'false')
    const mm = localStorage.getItem('maintenanceMode')
    setMaintenanceMode(mm === 'true')
    setPublishedLeaderboard(JSON.parse(localStorage.getItem('publishedLeaderboard') || 'null'))
    
    const handler = (e) => {
      const c = e.detail || e
      setComplaints(prev => {
        const updated = [c, ...prev]
        localStorage.setItem('complaints', JSON.stringify(updated))
        return updated
      })
      try { document.title = '(New) Admin Dashboard' } catch(_) {}
    }
    window.addEventListener('complaintSubmitted', handler)
    let unsub = null
    if (cloudEnabled()) {
      try {
        unsub = subscribeUsers((remoteUsers) => {
          try {
            const localUsers = JSON.parse(localStorage.getItem('users') || '[]')
            const byId = {}
            ;[...localUsers, ...remoteUsers].forEach(u => { byId[u.id] = u })
            const merged = Object.values(byId)
            setUsers(merged)
          } catch {
            setUsers(remoteUsers)
          }
        })
      } catch {}
    }
    return () => {
      window.removeEventListener('complaintSubmitted', handler)
      if (unsub) try { unsub() } catch {}
    }
  }, [])

  const loadUsers = () => {
    const allUsers = JSON.parse(localStorage.getItem('users') || '[]')
    setUsers(allUsers)
  }

  const loadComplaints = () => {
    const cs = JSON.parse(localStorage.getItem('complaints') || '[]')
    setComplaints(cs)
  }

  const loadGroups = () => {
    const gs = JSON.parse(localStorage.getItem('groups') || '[]')
    setGroups(gs)
  }

  const loadLogs = () => {
    setActivityLogs(getLogs())
  }
  const loadPendingReviews = () => {
    setPendingReviews(JSON.parse(localStorage.getItem('pendingReviews') || '[]'))
  }

  const deleteUser = (userId) => {
    if (!window.confirm('Remove this user from the system? This is irreversible.')) return
    const usersAll = JSON.parse(localStorage.getItem('users') || '[]')
    const userToDelete = usersAll.find(u => u.id === userId)
    const updatedUsers = usersAll.filter(u => u.id !== userId)
    localStorage.setItem('users', JSON.stringify(updatedUsers))
    setUsers(updatedUsers)
    const remainingComplaints = complaints.filter(c => c.userId !== userId)
    setComplaints(remainingComplaints)
    localStorage.setItem('complaints', JSON.stringify(remainingComplaints))
    logActivity('admin', adminUser.username || 'Admin', 'DELETE_USER', `Deleted user: ${userToDelete?.email || userId}`)
    alert('User removed from system')
  }

  const loadNotices = () => {
    const storedNotices = JSON.parse(localStorage.getItem('adminNotices') || '[]')
    setNotices(storedNotices)
  }

  const loadTheme = () => {
    const storedTheme = localStorage.getItem('adminTheme')
    const storedGradient = localStorage.getItem('adminBgGradient')
    const storedCardStyle = localStorage.getItem('adminCardStyle')
    if (storedTheme) setThemeColor(storedTheme)
    if (storedGradient) setBgGradient(storedGradient)
    if (storedCardStyle) setCardStyle(storedCardStyle)
  }

  const addNotice = () => {
    if (!newNotice.title || !newNotice.message) return
    
    const notice = {
      id: Date.now().toString(),
      ...newNotice,
      date: new Date().toISOString(),
      createdBy: adminUser.username || adminUser.name
    }
    
    const updatedNotices = [notice, ...notices]
    setNotices(updatedNotices)
    localStorage.setItem('adminNotices', JSON.stringify(updatedNotices))
    if (newNotice.targetUser && newNotice.targetUser !== 'all') {
      const uid = newNotice.targetUser
      const usersAll = JSON.parse(localStorage.getItem('users') || '[]')
      const updatedUsers = usersAll.map(u => {
        if (u.id === uid) {
          const existing = Array.isArray(u.notices) ? u.notices : []
          return { ...u, notices: [notice.id, ...existing] }
        }
        return u
      })
      localStorage.setItem('users', JSON.stringify(updatedUsers))
      setUsers(updatedUsers)
    }
    setNewNotice({ title: '', message: '', priority: 'normal', targetUser: 'all' })
    logActivity('admin', adminUser.username || 'Admin', 'POST_NOTICE', `Posted notice: ${notice.title}`)
  }

  const resolveComplaint = (id) => {
    const updated = complaints.map(c => c.id === id ? { ...c, status: 'resolved', isNew: false } : c)
    setComplaints(updated)
    localStorage.setItem('complaints', JSON.stringify(updated))
    logActivity('admin', adminUser.username || 'Admin', 'RESOLVE_COMPLAINT', `Resolved complaint ID: ${id}`)
  }

  const deleteComplaint = (id) => {
    if (!window.confirm('Delete complaint?')) return
    const updated = complaints.filter(c => c.id !== id)
    setComplaints(updated)
    localStorage.setItem('complaints', JSON.stringify(updated))
  }

  const openSuspensionModal = (user) => {
    setSuspensionModal({ show: true, userId: user.id, userName: user.name })
  }

  const applySuspension = (duration) => {
    const { userId } = suspensionModal
    if (!userId) return

    let suspensionEnd = null
    let statusText = 'Permanently Blocked'

    if (duration !== 'permanent') {
      const now = new Date()
      switch(duration) {
        case '1h': now.setHours(now.getHours() + 1); break;
        case '6h': now.setHours(now.getHours() + 6); break;
        case '12h': now.setHours(now.getHours() + 12); break;
        case '24h': now.setHours(now.getHours() + 24); break;
        case '1w': now.setDate(now.getDate() + 7); break;
        case '1m': now.setMonth(now.getMonth() + 1); break;
        default: break;
      }
      suspensionEnd = now.toISOString()
      statusText = `Suspended until ${now.toLocaleString()}`
    }

    const usersAll = JSON.parse(localStorage.getItem('users') || '[]')
    const updatedUsers = usersAll.map(u => u.id === userId ? { ...u, blocked: true, suspensionEnd } : u)
    localStorage.setItem('users', JSON.stringify(updatedUsers))
    setUsers(updatedUsers)
    
    const b = JSON.parse(localStorage.getItem('blockedUsers') || '[]')
    if (!b.includes(userId)) b.push(userId)
    localStorage.setItem('blockedUsers', JSON.stringify(b))
    setBlockedUsers(b)
    
    logActivity('admin', adminUser.username || 'Admin', 'BLOCK_USER', `${statusText} - User: ${suspensionModal.userName}`)
    alert(`User ${statusText}`)
    setSuspensionModal({ show: false, userId: null, userName: '' })
  }

  const unblockUser = (userId) => {
    const usersAll = JSON.parse(localStorage.getItem('users') || '[]')
    const updatedUsers = usersAll.map(u => u.id === userId ? { ...u, blocked: false, suspensionEnd: null } : u)
    localStorage.setItem('users', JSON.stringify(updatedUsers))
    setUsers(updatedUsers)
    const b = JSON.parse(localStorage.getItem('blockedUsers') || '[]').filter(x => x !== userId)
    localStorage.setItem('blockedUsers', JSON.stringify(b))
    setBlockedUsers(b)
    logActivity('admin', adminUser.username || 'Admin', 'UNBLOCK_USER', `Unblocked user ID: ${userId}`)
    alert('User unblocked')
  }

  const deleteNotice = (id) => {
    const updatedNotices = notices.filter(n => n.id !== id)
    setNotices(updatedNotices)
    localStorage.setItem('adminNotices', JSON.stringify(updatedNotices))
  }

  const sendAnimatedNotice = (notice) => {
    try {
      const animated = { ...notice, sentAt: new Date().toISOString() }
      const stored = JSON.parse(localStorage.getItem('adminNotices') || '[]')
      const updated = stored.map(n => n.id === notice.id ? { ...n, lastSent: animated.sentAt } : n)
      localStorage.setItem('adminNotices', JSON.stringify(updated))
      setNotices(updated)
      window.dispatchEvent(new CustomEvent('showAnimatedNotice', { detail: animated }))
      alert('Animated notice sent')
    } catch (err) {
      console.error(err)
    }
  }

  const applyTheme = () => {
    document.documentElement.style.setProperty('--primary-color', themeColor)
    localStorage.setItem('adminTheme', themeColor)
  }

  const applyBackground = () => {
    document.body.style.background = bgGradient
    localStorage.setItem('adminBgGradient', bgGradient)
  }

  const applyCardStyle = () => {
    localStorage.setItem('adminCardStyle', cardStyle)
    alert('Museum Card Style Updated!')
  }

  const createNewPage = () => {
    if (!newPage.name || !newPage.path) return
    
    const pages = JSON.parse(localStorage.getItem('adminPages') || '[]')
    const page = {
      id: Date.now().toString(),
      name: newPage.name,
      path: newPage.path,
      content: newPage.content,
      createdAt: new Date().toISOString()
    }
    
    pages.push(page)
    localStorage.setItem('adminPages', JSON.stringify(pages))
    setNewPage({ name: '', path: '', content: '' })
    alert(`Page "${newPage.name}" created! You'll need to add the route in App.jsx`)
  }

  const toggleChat = (open) => {
    localStorage.setItem('globalChatOpen', open ? 'true' : 'false')
    setChatOpen(open)
    window.dispatchEvent(new Event('chatToggle'))
  }

  const publishLeaderboard = () => {
    const usersData = JSON.parse(localStorage.getItem('users') || '[]')
    const leaderboardData = usersData.map(u => {
      const visitedCount = u.visited?.length || 0
      const quizScores = u.quizScores || []
      const avgQuizScore = quizScores.length > 0
        ? Math.round(quizScores.reduce((sum, q) => sum + q.percentage, 0) / quizScores.length)
        : 0
      const reviewsCount = u.reviews?.length || 0
      const wishlistCount = u.wishlist?.length || 0
      const points = (visitedCount * 10) + (avgQuizScore * 2) + (reviewsCount * 5) + (wishlistCount * 2)
      return { id: u.id, name: u.name, email: u.email, visitedCount, avgQuizScore, reviewsCount, wishlistCount, points }
    })
    leaderboardData.sort((a,b) => b.points - a.points)
    localStorage.setItem('publishedLeaderboard', JSON.stringify(leaderboardData))
    setPublishedLeaderboard(leaderboardData)
    alert('Leaderboard published!')
  }

  const unpublishLeaderboard = () => {
    localStorage.removeItem('publishedLeaderboard')
    setPublishedLeaderboard(null)
    alert('Published leaderboard removed')
  }

  const exportUsers = () => {
    const csv = [
      ['Name', 'Email', 'Password', 'Visited Museums', 'Quiz Scores', 'Reviews'],
      ...users.map(u => [
        u.name,
        u.email,
        u.password || 'N/A',
        u.visited?.length || 0,
        u.quizScores?.length || 0,
        u.reviews?.length || 0
      ])
    ].map(row => row.join(',')).join('\n')
    
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'users_export.csv'
    a.click()
  }

  const toggleMaintenance = () => {
    const newState = !maintenanceMode
    setMaintenanceMode(newState)
    localStorage.setItem('maintenanceMode', newState ? 'true' : 'false')
    logActivity('admin', adminUser.username || 'Admin', 'MAINTENANCE_MODE', `Maintenance mode ${newState ? 'enabled' : 'disabled'}`)
    alert(`System Maintenance Mode is now ${newState ? 'ON' : 'OFF'}`)
  }

  const handleClearLogs = () => {
    if (window.confirm('Are you sure you want to clear all system logs? This action cannot be undone.')) {
      clearSystemLogs()
      setActivityLogs([])
      logActivity('admin', adminUser.username || 'Admin', 'CLEAR_LOGS', 'System logs cleared')
      alert('Logs cleared successfully')
    }
  }

  const backupSystem = () => {
    const data = {
      users: JSON.parse(localStorage.getItem('users') || '[]'),
      museums: JSON.parse(localStorage.getItem('museums') || '[]'),
      complaints: JSON.parse(localStorage.getItem('complaints') || '[]'),
      notices: JSON.parse(localStorage.getItem('adminNotices') || '[]'),
      logs: JSON.parse(localStorage.getItem('activityLogs') || '[]'),
      groups: JSON.parse(localStorage.getItem('groups') || '[]'),
      backupDate: new Date().toISOString()
    }
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `museum_fusion_backup_${new Date().toISOString().slice(0,10)}.json`
    a.click()
    logActivity('admin', adminUser.username || 'Admin', 'SYSTEM_BACKUP', 'System data backup generated')
  }

  const handleRestoreClick = () => {
    fileInputRef.current.click()
  }

  const handleRestoreFile = (e) => {
    const file = e.target.files[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target.result)
        if (window.confirm(`Restore system from backup dated ${data.backupDate || 'unknown'}? This will overwrite current data.`)) {
          if (data.users) localStorage.setItem('users', JSON.stringify(data.users))
          if (data.museums) localStorage.setItem('museums', JSON.stringify(data.museums))
          if (data.complaints) localStorage.setItem('complaints', JSON.stringify(data.complaints))
          if (data.notices) localStorage.setItem('adminNotices', JSON.stringify(data.notices))
          if (data.logs) localStorage.setItem('activityLogs', JSON.stringify(data.logs))
          if (data.groups) localStorage.setItem('groups', JSON.stringify(data.groups))
          
          alert('System restored successfully! Reloading...')
          window.location.reload()
        }
      } catch (err) {
        alert('Error restoring backup: Invalid file format')
        console.error(err)
      }
    }
    reader.readAsText(file)
    e.target.value = null // reset input
  }

  const toggleWidget = (widget) => {
    const newLayout = { ...dashboardLayout, [widget]: !dashboardLayout[widget] }
    setDashboardLayout(newLayout)
    localStorage.setItem('adminDashboardLayout', JSON.stringify(newLayout))
  }

  const handleRoleChange = (userId, newRole) => {
    const usersAll = JSON.parse(localStorage.getItem('users') || '[]')
    const updated = usersAll.map(u => u.id === userId ? { ...u, role: newRole } : u)
    localStorage.setItem('users', JSON.stringify(updated))
    setUsers(updated)
    logActivity('admin', adminUser.username || 'Admin', 'UPDATE_ROLE', `Changed user ${userId} role to ${newRole}`)
  }

  const toggleDataCollection = () => {
    const newState = !dataCollectionEnabled
    setDataCollectionEnabled(newState)
    localStorage.setItem('dataCollectionEnabled', newState ? 'true' : 'false')
    logActivity('admin', adminUser.username || 'Admin', 'DATA_COLLECTION_TOGGLE', `Data collection ${newState ? 'enabled' : 'disabled'}`)
  }

  const addCollectionField = () => {
    const label = prompt('Enter field label (e.g., "Phone Number"):')
    if (!label) return
    const type = prompt('Enter field type (text, number, date, file):', 'text')
    if (!type) return

    const newField = { id: Date.now(), label, type: type.toLowerCase() }
    const updated = [...dataCollectionFields, newField]
    setDataCollectionFields(updated)
    localStorage.setItem('dataCollectionFields', JSON.stringify(updated))
  }

  const removeCollectionField = (id) => {
    if (!window.confirm('Remove this field?')) return
    const updated = dataCollectionFields.filter(f => f.id !== id)
    setDataCollectionFields(updated)
    localStorage.setItem('dataCollectionFields', JSON.stringify(updated))
  }

  const clearCollectedData = () => {
    if (!window.confirm('Clear all collected user data?')) return
    setCollectedData({})
    localStorage.removeItem('collectedUserData')
  }

  return (
    <div className="admin-dashboard">
      <div className="admin-header" style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
        <div className="header-left">
          <h1>👑 Admin Dashboard</h1>
          <p>Welcome, {adminUser.username || adminUser.name} | Status: <span style={{color: '#4caf50'}}>Online</span></p>
        </div>
        <div className="header-right" style={{display: 'flex', gap: '15px', alignItems: 'center'}}>
          <div className="notification-bell" style={{position: 'relative', cursor: 'pointer'}} onClick={() => setShowNotifications(!showNotifications)}>
            <Bell size={24} color="white" />
            {notifications.length > 0 && <span className="badge" style={{position: 'absolute', top: -5, right: -5, background: 'red', color: 'white', borderRadius: '50%', padding: '2px 6px', fontSize: '10px'}}>{notifications.length}</span>}
            {showNotifications && (
              <div className="notification-dropdown" style={{position: 'absolute', right: 0, top: 30, background: 'white', color: 'black', width: '300px', boxShadow: '0 5px 15px rgba(0,0,0,0.2)', borderRadius: '8px', zIndex: 1000, padding: '10px'}}>
                <h4 style={{margin: '0 0 10px 0', borderBottom: '1px solid #eee', paddingBottom: '5px'}}>Notifications</h4>
                {notifications.length === 0 ? <p style={{fontSize: '12px', color: '#666'}}>No new notifications</p> : notifications.map(n => (
                  <div key={n.id} style={{padding: '8px', borderBottom: '1px solid #eee', fontSize: '12px', display: 'flex', flexDirection: 'column'}}>
                    <span style={{fontWeight: 'bold'}}>{n.message}</span>
                    <small style={{color: '#888'}}>{n.time}</small>
                  </div>
                ))}
              </div>
            )}
          </div>
          <button onClick={() => setShowSettings(true)} style={{background: 'none', border: 'none', cursor: 'pointer', color: 'white'}} title="Dashboard Settings"><Settings size={24} /></button>
          <button onClick={() => window.location.reload()} style={{background: 'none', border: 'none', cursor: 'pointer', color: 'white'}} title="Logout"><LogOut size={24} /></button>
        </div>
      </div>

      <div className="admin-tabs">
        <button className={`admin-tab ${activeTab === 'overview' ? 'active' : ''}`} onClick={() => setActiveTab('overview')}>📊 Overview</button>
        <button className={`admin-tab ${activeTab === 'users' ? 'active' : ''}`} onClick={() => setActiveTab('users')}>👥 Users ({users.length})</button>
        <button className={`admin-tab ${activeTab === 'museums' ? 'active' : ''}`} onClick={() => setActiveTab('museums')}>🏛️ Museums</button>
        <button className={`admin-tab ${activeTab === 'notices' ? 'active' : ''}`} onClick={() => setActiveTab('notices')}>📢 Notices</button>
        <button className={`admin-tab ${activeTab === 'theme' ? 'active' : ''}`} onClick={() => setActiveTab('theme')}>🎨 Theme</button>
        <button className={`admin-tab ${activeTab === 'pages' ? 'active' : ''}`} onClick={() => setActiveTab('pages')}>📄 Pages</button>
        <button className={`admin-tab ${activeTab === 'tools' ? 'active' : ''}`} onClick={() => setActiveTab('tools')}>🛠️ Tools</button>
        <button className={`admin-tab ${activeTab === 'moderation' ? 'active' : ''}`} onClick={() => { setActiveTab('moderation'); loadPendingReviews() }}>🧹 Moderation</button>
        <button className={`admin-tab ${activeTab === 'complaints' ? 'active' : ''}`} onClick={() => setActiveTab('complaints')}>📝 Complaints ({complaints.filter(c => c.status !== 'resolved').length})</button>
        <button className={`admin-tab ${activeTab === 'collection' ? 'active' : ''}`} onClick={() => setActiveTab('collection')}>📋 Data Collection</button>
        <button className={`admin-tab ${activeTab === 'logs' ? 'active' : ''}`} onClick={() => { setActiveTab('logs'); loadLogs(); }}>🕒 Activity Logs</button>
      </div>

      <div className="admin-content">
        {activeTab === 'overview' && (
          <div className="tab-content">
            {dashboardLayout.stats && (
              <div className="overview-grid" style={{marginBottom: '20px'}}>
                <div className="stat-card">
                   <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}><h3>Total Users</h3><Users size={20} /></div>
                   <p className="stat-value">{users.length}</p>
                </div>
                <div className="stat-card">
                   <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}><h3>Active Now</h3><Activity size={20} /></div>
                   <p className="stat-value">{activeUsersCount}</p>
                </div>
                <div className="stat-card">
                   <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}><h3>Complaints</h3><AlertTriangle size={20} /></div>
                   <p className="stat-value">{complaints.filter(c => c.status !== 'resolved').length}</p>
                </div>
                <div className="stat-card">
                   <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}><h3>Logs</h3><Layout size={20} /></div>
                   <p className="stat-value">{activityLogs.length}</p>
                </div>
              </div>
            )}
            {dashboardLayout.stats && (
              <div style={{display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(280px, 1fr))', gap:'16px', marginBottom:'20px'}}>
                <div style={{background:'rgba(255,255,255,0.9)', padding:'12px', borderRadius:'10px'}}>
                  <h3 style={{marginBottom:'8px'}}>Top Visited Museums</h3>
                  <div>
                    {(() => {
                      const counts = {}
                      users.forEach(u => (u.visited||[]).forEach(v => { counts[v.museumId] = (counts[v.museumId]||0)+1 }))
                      const top = Object.entries(counts).sort((a,b)=>b[1]-a[1]).slice(0,5)
                      if (top.length===0) return <p>No data</p>
                      return top.map(([mid,c]) => {
                        const m = museums.find(x=>x.id===mid)
                        const name = m?.name || mid
                        return <div key={mid} style={{display:'flex', justifyContent:'space-between', fontSize:'0.95rem', padding:'4px 0'}}><span>{name}</span><span>{c}</span></div>
                      })
                    })()}
                  </div>
                </div>
                <div style={{background:'rgba(255,255,255,0.9)', padding:'12px', borderRadius:'10px'}}>
                  <h3 style={{marginBottom:'8px'}}>Top Wishlisted Museums</h3>
                  <div>
                    {(() => {
                      const counts = {}
                      users.forEach(u => (u.wishlist||[]).forEach(mid => { counts[mid] = (counts[mid]||0)+1 }))
                      const top = Object.entries(counts).sort((a,b)=>b[1]-a[1]).slice(0,5)
                      if (top.length===0) return <p>No data</p>
                      return top.map(([mid,c]) => {
                        const m = museums.find(x=>x.id===mid)
                        const name = m?.name || mid
                        return <div key={mid} style={{display:'flex', justifyContent:'space-between', fontSize:'0.95rem', padding:'4px 0'}}><span>{name}</span><span>{c}</span></div>
                      })
                    })()}
                  </div>
                </div>
              </div>
            )}

            {dashboardLayout.charts && (
              <div className="charts-section" style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px', marginBottom: '20px'}}>
                 <div className="chart-card" style={{background: 'rgba(255,255,255,0.9)', padding: '15px', borderRadius: '10px', boxShadow: '0 4px 6px rgba(0,0,0,0.1)'}}>
                    <h3 style={{color: '#333', marginBottom: '10px'}}>User Growth (Mock)</h3>
                    <ResponsiveContainer width="100%" height={200}>
                      <LineChart data={[{name:'Jan', users:10}, {name:'Feb', users:25}, {name:'Mar', users:40}, {name:'Apr', users:35}, {name:'May', users:55}, {name:'Jun', users:users.length}]}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" />
                        <YAxis />
                        <Tooltip />
                        <Line type="monotone" dataKey="users" stroke="#8884d8" />
                      </LineChart>
                    </ResponsiveContainer>
                 </div>
                 <div className="chart-card" style={{background: 'rgba(255,255,255,0.9)', padding: '15px', borderRadius: '10px', boxShadow: '0 4px 6px rgba(0,0,0,0.1)'}}>
                    <h3 style={{color: '#333', marginBottom: '10px'}}>Activity Breakdown</h3>
                    <ResponsiveContainer width="100%" height={200}>
                      <BarChart data={[{name:'Visits', val: users.reduce((acc, u) => acc + (u.visited?.length||0), 0)}, {name:'Reviews', val: users.reduce((acc, u) => acc + (u.reviews?.length||0), 0)}, {name:'Quiz', val: users.reduce((acc, u) => acc + (u.quizScores?.length||0), 0)}]}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" />
                        <YAxis />
                        <Tooltip />
                        <Bar dataKey="val" fill="#82ca9d" />
                      </BarChart>
                    </ResponsiveContainer>
                 </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'users' && (
          <div className="tab-content">
            <div className="section-header">
              <h2>User Management</h2>
              <button onClick={exportUsers} className="btn-secondary">Export CSV</button>
            </div>
            <div className="users-list">
              {users.map(u => (
                <div key={u.id} className={`user-card ${blockedUsers.includes(u.id) ? 'blocked' : ''}`}>
                  <div className="user-info">
                    <h3>
                      {u.name} 
                      {blockedUsers.includes(u.id) && (
                        <span className="badge-blocked">
                          {u.suspensionEnd ? 'SUSPENDED' : 'BLOCKED'}
                        </span>
                      )}
                    </h3>
                    <p>{u.email}</p>
                    {u.suspensionEnd && new Date(u.suspensionEnd) > new Date() && (
                      <p className="text-danger" style={{fontSize: '0.85rem', color: '#dc3545'}}>
                        Until: {new Date(u.suspensionEnd).toLocaleString()}
                      </p>
                    )}
                    <p>Password: {u.password}</p>
                    <p className="user-stats">
                      <span>Visited: {u.visited?.length || 0}</span>
                      <span>Reviews: {u.reviews?.length || 0}</span>
                    </p>
                    <div className="role-selector" style={{marginTop: '10px'}}>
                      <label style={{fontSize: '0.8rem', marginRight: '5px'}}>Role:</label>
                      <select value={u.role || 'User'} onChange={(e) => handleRoleChange(u.id, e.target.value)} style={{padding: '2px 5px', borderRadius: '4px'}}>
                        <option value="User">User</option>
                        <option value="Editor">Editor</option>
                        <option value="Moderator">Moderator</option>
                        <option value="Admin">Admin</option>
                      </select>
                    </div>
                  </div>
                  <div className="user-actions">
                    {blockedUsers.includes(u.id) ? (
                      <button onClick={() => unblockUser(u.id)} className="btn-success">Unblock</button>
                    ) : (
                      <button onClick={() => openSuspensionModal(u)} className="btn-warning">Suspend/Block</button>
                    )}
                    <button onClick={() => deleteUser(u.id)} className="btn-danger">Delete</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'moderation' && (
          <div className="tab-content">
            <h2>Review Moderation</h2>
            {pendingReviews.length > 0 && (
              <div style={{display:'flex', gap:'8px', marginBottom:'10px', flexWrap:'wrap'}}>
                <button className="btn-secondary" onClick={()=>{
                  setSelectedReviews(pendingReviews.map(r=>r.id))
                }}>Select All</button>
                <button className="btn-success" onClick={()=>{
                  const toApprove = new Set(selectedReviews)
                  const remaining = pendingReviews.filter(x=>!toApprove.has(x.id))
                  localStorage.setItem('pendingReviews', JSON.stringify(remaining))
                  setPendingReviews(remaining)
                  const usersAll = JSON.parse(localStorage.getItem('users') || '[]')
                  const updated = usersAll.map(u => {
                    const userPendings = pendingReviews.filter(pr => pr.userId === u.id && toApprove.has(pr.id))
                    if (userPendings.length){
                      const updatedReviews = (u.reviews||[]).map(r => {
                        const match = userPendings.find(pr => pr.museumId===r.museumId && pr.date===r.date && pr.notes===r.notes)
                        if (match) return { ...r, status: 'approved' }
                        return r
                      })
                      return { ...u, reviews: updatedReviews }
                    }
                    return u
                  })
                  localStorage.setItem('users', JSON.stringify(updated))
                  setUsers(updated)
                  setSelectedReviews([])
                  logActivity('admin', adminUser.username || 'Admin', 'BULK_APPROVE_REVIEWS', `Approved ${toApprove.size} reviews`)
                }}>Approve Selected</button>
                <button className="btn-danger" onClick={()=>{
                  const toReject = new Set(selectedReviews)
                  const remaining = pendingReviews.filter(x=>!toReject.has(x.id))
                  localStorage.setItem('pendingReviews', JSON.stringify(remaining))
                  setPendingReviews(remaining)
                  const usersAll = JSON.parse(localStorage.getItem('users') || '[]')
                  const updated = usersAll.map(u => {
                    const userPendings = pendingReviews.filter(pr => pr.userId === u.id && toReject.has(pr.id))
                    if (userPendings.length){
                      const updatedReviews = (u.reviews||[]).map(r => {
                        const match = userPendings.find(pr => pr.museumId===r.museumId && pr.date===r.date && pr.notes===r.notes)
                        if (match) return { ...r, status: 'rejected' }
                        return r
                      })
                      return { ...u, reviews: updatedReviews }
                    }
                    return u
                  })
                  localStorage.setItem('users', JSON.stringify(updated))
                  setUsers(updated)
                  setSelectedReviews([])
                  logActivity('admin', adminUser.username || 'Admin', 'BULK_REJECT_REVIEWS', `Rejected ${toReject.size} reviews`)
                }}>Reject Selected</button>
              </div>
            )}
            {pendingReviews.length === 0 ? <p>No pending reviews.</p> : (
              <div className="reviews-list">
                {pendingReviews.map(pr => (
                  <div key={pr.id} className="review-item">
                    <div className="review-header">
                      <h4>{pr.userName} · {pr.museumId}</h4>
                      <div className="stars">{'⭐'.repeat(pr.rating)}</div>
                    </div>
                    <p className="review-notes">{pr.notes}</p>
                    <div className="review-actions">
                      <label style={{display:'inline-flex', alignItems:'center', gap:'6px', marginRight:'8px'}}>
                        <input type="checkbox" checked={selectedReviews.includes(pr.id)} onChange={(e)=>{
                          const checked = e.target.checked
                          setSelectedReviews(prev => checked ? [...prev, pr.id] : prev.filter(x=>x!==pr.id))
                        }} />
                        Select
                      </label>
                      <button className="btn-success" onClick={()=>{
                        const remaining = pendingReviews.filter(x=>x.id!==pr.id)
                        localStorage.setItem('pendingReviews', JSON.stringify(remaining))
                        setPendingReviews(remaining)
                        const usersAll = JSON.parse(localStorage.getItem('users') || '[]')
                        const updated = usersAll.map(u => {
                          if (u.id === pr.userId){
                            const updatedReviews = (u.reviews||[]).map(r => {
                              if (r.museumId===pr.museumId && r.date===pr.date && r.notes===pr.notes){ return { ...r, status: 'approved' } }
                              return r
                            })
                            return { ...u, reviews: updatedReviews }
                          }
                          return u
                        })
                        localStorage.setItem('users', JSON.stringify(updated))
                        setUsers(updated)
                        logActivity('admin', adminUser.username || 'Admin', 'APPROVE_REVIEW', `Approved review by ${pr.userName}`)
                      }}>Approve</button>
                      <button className="btn-danger" onClick={()=>{
                        const remaining = pendingReviews.filter(x=>x.id!==pr.id)
                        localStorage.setItem('pendingReviews', JSON.stringify(remaining))
                        setPendingReviews(remaining)
                        const usersAll = JSON.parse(localStorage.getItem('users') || '[]')
                        const updated = usersAll.map(u => {
                          if (u.id === pr.userId){
                            const updatedReviews = (u.reviews||[]).map(r => {
                              if (r.museumId===pr.museumId && r.date===pr.date && r.notes===pr.notes){ return { ...r, status: 'rejected' } }
                              return r
                            })
                            return { ...u, reviews: updatedReviews }
                          }
                          return u
                        })
                        localStorage.setItem('users', JSON.stringify(updated))
                        setUsers(updated)
                        logActivity('admin', adminUser.username || 'Admin', 'REJECT_REVIEW', `Rejected review by ${pr.userName}`)
                      }}>Reject</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'museums' && <MuseumEditor cardStyle={cardStyle} />}

        {activeTab === 'notices' && (
          <div className="tab-content">
            <h2>Manage Notices</h2>
            <div className="add-notice-form">
              <input 
                type="text" 
                placeholder="Notice Title" 
                value={newNotice.title}
                onChange={e => setNewNotice({...newNotice, title: e.target.value})}
              />
              <textarea 
                placeholder="Notice Message" 
                value={newNotice.message}
                onChange={e => setNewNotice({...newNotice, message: e.target.value})}
              ></textarea>
              <select 
                value={newNotice.targetUser}
                onChange={e => setNewNotice({...newNotice, targetUser: e.target.value})}
              >
                <option value="all">All Users</option>
                {users.map(u => (
                  <option key={u.id} value={u.id}>{u.name} ({u.email})</option>
                ))}
              </select>
              <select 
                value={newNotice.priority}
                onChange={e => setNewNotice({...newNotice, priority: e.target.value})}
              >
                <option value="normal">Normal Priority</option>
                <option value="high">High Priority</option>
                <option value="low">Low Priority</option>
              </select>
              <button onClick={addNotice} className="btn-primary">Post Notice</button>
            </div>
            
            <div className="notices-list">
              {notices.map(notice => (
                <div key={notice.id} className={`notice-item ${notice.priority}`}>
                  <div className="notice-content">
                    <h4>{notice.title}</h4>
                    <p>{notice.message}</p>
                    <span className="notice-meta">Posted: {new Date(notice.date).toLocaleDateString()} by {notice.createdBy}</span>
                  </div>
                  <div className="notice-actions">
                    <button onClick={() => sendAnimatedNotice(notice)} className="btn-secondary">Send Animation</button>
                    <button onClick={() => deleteNotice(notice.id)} className="btn-danger">Delete</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'theme' && (
          <div className="tab-content">
            <h2>Customize Admin Theme</h2>
            <div className="theme-controls">
              <div className="control-group">
                <label>Primary Color</label>
                <input 
                  type="color" 
                  value={themeColor} 
                  onChange={e => setThemeColor(e.target.value)} 
                />
                <button onClick={applyTheme} className="btn-primary">Apply Color</button>
              </div>
              
              <div className="control-group">
                <label>Background Gradient</label>
                <select onChange={e => setBgGradient(e.target.value)} value={bgGradient}>
                  <option value="linear-gradient(135deg, #667eea 0%, #764ba2 100%)">Purple Dream (Default)</option>
                  <option value="linear-gradient(120deg, #f6d365 0%, #fda085 100%)">Warm Sunset</option>
                  <option value="linear-gradient(to right, #4facfe 0%, #00f2fe 100%)">Ocean Blue</option>
                  <option value="linear-gradient(to top, #30cfd0 0%, #330867 100%)">Deep Night</option>
                  <option value="linear-gradient(to right, #43e97b 0%, #38f9d7 100%)">Spring Breeze</option>
                  <option value="linear-gradient(to top, #09203f 0%, #537895 100%)">Midnight City</option>
                  <option value="linear-gradient(to right, #fa709a 0%, #fee140 100%)">Fruit Sorbet</option>
                  <option value="linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)">Cloudy Day</option>
                  <option value="radial-gradient(circle at 10% 20%, rgb(0, 0, 0) 0%, rgb(64, 64, 64) 90.2%)">Dark Matter</option>
                </select>
                <button onClick={applyBackground} className="btn-primary">Apply Background</button>
              </div>

              <div className="control-group">
                <label>Museum Card Style</label>
                <select onChange={e => setCardStyle(e.target.value)} value={cardStyle}>
                  <option value="modern">Modern (Default)</option>
                  <option value="classic">Classic</option>
                  <option value="glass">Glassmorphism</option>
                  <option value="neon">Cyber Neon</option>
                  <option value="minimal">Minimalist</option>
                </select>
                <button onClick={applyCardStyle} className="btn-primary">Apply Style</button>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'pages' && (
          <div className="tab-content">
            <h2>Create New Page</h2>
            <div className="page-form">
              <input 
                type="text" 
                placeholder="Page Name (e.g. Events)" 
                value={newPage.name}
                onChange={e => setNewPage({...newPage, name: e.target.value})}
              />
              <input 
                type="text" 
                placeholder="URL Path (e.g. /events)" 
                value={newPage.path}
                onChange={e => setNewPage({...newPage, path: e.target.value})}
              />
              <textarea 
                placeholder="Page Content (HTML/Text)" 
                value={newPage.content}
                onChange={e => setNewPage({...newPage, content: e.target.value})}
              ></textarea>
              <button onClick={createNewPage} className="btn-primary">Create Page</button>
            </div>
          </div>
        )}

        {activeTab === 'tools' && (
          <div className="tab-content">
            <h2>Admin Tools</h2>
            <div className="tools-grid">
              <div className="tool-card">
                <h3>Global Chat</h3>
                <p>Status: {chatOpen ? 'Enabled' : 'Disabled'}</p>
                <button onClick={() => toggleChat(!chatOpen)} className={`btn-${chatOpen ? 'danger' : 'success'}`}>
                  {chatOpen ? 'Disable Chat' : 'Enable Chat'}
                </button>
              </div>
              <div className="tool-card">
                <h3>Leaderboard</h3>
                <p>Status: {publishedLeaderboard ? 'Published' : 'Hidden'}</p>
                {publishedLeaderboard ? (
                  <button onClick={unpublishLeaderboard} className="btn-danger">Unpublish Leaderboard</button>
                ) : (
                  <button onClick={publishLeaderboard} className="btn-success">Publish Leaderboard</button>
                )}
              </div>
              <div className="tool-card">
                <h3>Maintenance Mode</h3>
                <p>Status: {maintenanceMode ? 'Active (Users Blocked)' : 'Inactive'}</p>
                <button onClick={toggleMaintenance} className={`btn-${maintenanceMode ? 'success' : 'danger'}`}>
                  {maintenanceMode ? 'Disable Maintenance' : 'Enable Maintenance'}
                </button>
              </div>
              <div className="tool-card">
                <h3>System Data</h3>
                <p>Backup or Restore</p>
                <div style={{display: 'flex', gap: '0.5rem', flexWrap: 'wrap'}}>
                  <button onClick={backupSystem} className="btn-primary">Backup Data</button>
                  <button onClick={handleRestoreClick} className="btn-warning">Restore Data</button>
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    style={{display: 'none'}} 
                    accept=".json" 
                    onChange={handleRestoreFile} 
                  />
                </div>
              </div>
              <div className="tool-card">
                <h3>System Logs</h3>
                <p>Entries: {activityLogs.length}</p>
                <button onClick={handleClearLogs} className="btn-danger">Clear All Logs</button>
              </div>
              <div className="tool-card">
                <h3>Featured Museum of the Week</h3>
                <p>Status: {featuredMuseumId ? `Selected (${(museums.find(m=>m.id===featuredMuseumId)||{}).name||featuredMuseumId})` : 'None'}</p>
                <select value={featuredMuseumId} onChange={e => setFeaturedMuseumId(e.target.value)}>
                  <option value="">Select museum</option>
                  {museums.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                </select>
                <div style={{display:'flex', gap:'8px', marginTop:'8px', flexWrap:'wrap'}}>
                  <button onClick={()=>{
                    if (!featuredMuseumId) return
                    localStorage.setItem('featuredMuseumId', featuredMuseumId)
                    alert('Featured museum updated')
                  }} className="btn-success">Publish Featured</button>
                  <button onClick={()=>{
                    localStorage.removeItem('featuredMuseumId')
                    setFeaturedMuseumId('')
                    alert('Featured museum cleared')
                  }} className="btn-danger">Clear Featured</button>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'complaints' && (
          <div className="tab-content">
            <h2>User Complaints</h2>
            {complaints.length === 0 ? <p>No complaints.</p> : (
              <div className="complaints-list">
                {complaints.map(c => (
                  <div key={c.id} className={`complaint-card ${c.status}`}>
                    <div className="complaint-header">
                      <h4>{c.subject} {c.isNew && <span className="new-badge">NEW</span>}</h4>
                      <span className="complaint-status">{c.status}</span>
                    </div>
                    <p className="complaint-user">From: {c.userName} ({c.userEmail})</p>
                    <p className="complaint-msg">{c.message}</p>
                    <div className="complaint-actions">
                      {c.status !== 'resolved' && (
                        <button onClick={() => resolveComplaint(c.id)} className="btn-success">Mark Resolved</button>
                      )}
                      <button onClick={() => deleteComplaint(c.id)} className="btn-danger">Delete</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'collection' && (
          <div className="tab-content">
            <div className="section-header">
              <h2>User Data Collection</h2>
              <button onClick={toggleDataCollection} className={`btn-${dataCollectionEnabled ? 'danger' : 'success'}`}>
                {dataCollectionEnabled ? 'Disable Global Popup' : 'Enable Global Popup'}
              </button>
            </div>

            <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem'}}>
              <div className="form-builder" style={{background: '#f8f9fa', padding: '1.5rem', borderRadius: '8px'}}>
                 <h3>Form Builder</h3>
                 <p style={{fontSize: '0.9rem', color: '#666', marginBottom: '1rem'}}>Define fields that users must fill out.</p>
                 <div className="fields-list" style={{marginBottom: '1rem'}}>
                   {dataCollectionFields.length === 0 ? <p>No fields defined.</p> : dataCollectionFields.map(f => (
                     <div key={f.id} style={{display: 'flex', justifyContent: 'space-between', padding: '10px', background: 'white', marginBottom: '8px', borderRadius: '4px', border: '1px solid #ddd'}}>
                       <span><strong>{f.label}</strong> <span style={{fontSize: '0.8rem', color: '#888'}}>({f.type})</span></span>
                       <button onClick={() => removeCollectionField(f.id)} className="btn-danger" style={{padding: '2px 6px', fontSize: '0.8rem'}}>Remove</button>
                     </div>
                   ))}
                 </div>
                 <button onClick={addCollectionField} className="btn-primary">+ Add Field</button>
              </div>

              <div className="submissions-viewer" style={{background: '#f8f9fa', padding: '1.5rem', borderRadius: '8px'}}>
                 <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem'}}>
                    <h3>Submissions ({Object.keys(collectedData).length})</h3>
                    {Object.keys(collectedData).length > 0 && <button onClick={clearCollectedData} className="btn-secondary" style={{fontSize: '0.8rem'}}>Clear All</button>}
                 </div>
                 <div className="submissions-list" style={{maxHeight: '400px', overflowY: 'auto'}}>
                    {Object.keys(collectedData).length === 0 ? <p>No submissions yet.</p> : Object.entries(collectedData).map(([uid, data]) => (
                      <div key={uid} style={{background: 'white', padding: '10px', marginBottom: '10px', borderRadius: '4px', border: '1px solid #ddd'}}>
                        <h4 style={{marginBottom: '5px'}}>User ID: {uid} <span style={{fontSize: '0.8rem', color: '#888'}}>({new Date(data.submittedAt).toLocaleDateString()})</span></h4>
                        <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))', gap: '10px'}}>
                          {Object.entries(data).map(([key, value]) => {
                            if (key === 'submittedAt') return null;
                            if (typeof value === 'string' && value.startsWith('data:image')) {
                              return (
                                <div key={key} style={{gridColumn: 'span 2'}}>
                                  <strong style={{display: 'block', fontSize: '0.8rem'}}>{key}:</strong>
                                  <img src={value} alt={key} style={{maxWidth: '100px', maxHeight: '100px', objectFit: 'cover', borderRadius: '4px', border: '1px solid #eee'}} />
                                </div>
                              )
                            }
                            return (
                              <div key={key}>
                                <strong style={{display: 'block', fontSize: '0.8rem'}}>{key}:</strong>
                                <span style={{fontSize: '0.9rem'}}>{value}</span>
                              </div>
                            )
                          })}
                        </div>
                      </div>
                    ))}
                 </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'logs' && (
          <div className="tab-content">
            <h2>System Activity Logs</h2>
            <button onClick={loadLogs} className="btn-secondary" style={{marginBottom: '1rem'}}>Refresh Logs</button>
            <div className="logs-table-container">
              <table className="logs-table">
                <thead>
                  <tr>
                    <th>Time</th>
                    <th>User</th>
                    <th>Action</th>
                    <th>Details</th>
                  </tr>
                </thead>
                <tbody>
                  {activityLogs.map(log => (
                    <tr key={log.id}>
                      <td>{new Date(log.timestamp).toLocaleString()}</td>
                      <td>{log.username}</td>
                      <td><span className="log-action">{log.action}</span></td>
                      <td>{log.details}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {showSettings && (
        <div className="modal-overlay" onClick={() => setShowSettings(false)} style={{position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 2000}}>
          <div className="modal-content" onClick={e => e.stopPropagation()} style={{background: 'white', padding: '20px', borderRadius: '8px', maxWidth: '500px', width: '90%'}}>
             <h2 style={{borderBottom: '1px solid #eee', paddingBottom: '10px', marginBottom: '20px'}}>Dashboard Settings</h2>
             <div className="setting-group" style={{marginBottom: '20px'}}>
               <h3 style={{marginBottom: '10px'}}>Layout Customization</h3>
               <div style={{display: 'flex', gap: '15px', flexWrap: 'wrap'}}>
                 <label style={{display: 'flex', alignItems: 'center', gap: '5px', cursor: 'pointer'}}>
                    <input type="checkbox" checked={dashboardLayout.stats} onChange={() => toggleWidget('stats')} /> 
                    Stats Cards
                 </label>
                 <label style={{display: 'flex', alignItems: 'center', gap: '5px', cursor: 'pointer'}}>
                    <input type="checkbox" checked={dashboardLayout.charts} onChange={() => toggleWidget('charts')} /> 
                    Analytics Charts
                 </label>
               </div>
             </div>
             <div className="setting-group" style={{marginBottom: '20px'}}>
               <h3 style={{marginBottom: '10px'}}>Security & Access</h3>
               <div style={{background: '#f8f9fa', padding: '10px', borderRadius: '4px', fontSize: '14px'}}>
                 <p style={{marginBottom: '5px'}}><strong>Session Timeout:</strong> 30 minutes (Active)</p>
                 <p style={{marginBottom: '5px'}}><strong>RBAC System:</strong> Enforced</p>
                 <p style={{color: '#666', fontSize: '12px'}}>* Roles can be managed in the Users tab.</p>
               </div>
             </div>
             <div style={{display: 'flex', justifyContent: 'flex-end'}}>
                <button className="btn-primary" onClick={() => setShowSettings(false)}>Close</button>
             </div>
          </div>
        </div>
      )}

      {suspensionModal.show && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3>Suspend User: {suspensionModal.userName}</h3>
            <p>Select duration for suspension:</p>
            <div className="suspension-options">
              <button onClick={() => applySuspension('1h')} className="btn-secondary">1 Hour</button>
              <button onClick={() => applySuspension('6h')} className="btn-secondary">6 Hours</button>
              <button onClick={() => applySuspension('12h')} className="btn-secondary">12 Hours</button>
              <button onClick={() => applySuspension('24h')} className="btn-secondary">24 Hours</button>
              <button onClick={() => applySuspension('1w')} className="btn-secondary">1 Week</button>
              <button onClick={() => applySuspension('1m')} className="btn-secondary">1 Month</button>
              <button onClick={() => applySuspension('permanent')} className="btn-danger">Permanent Block</button>
            </div>
            <button onClick={() => setSuspensionModal({ show: false, userId: null, userName: '' })} className="btn-text" style={{marginTop: '1rem'}}>Cancel</button>
          </div>
        </div>
      )}
    </div>
  )
}

export default AdminDashboard
