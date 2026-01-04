import { useState, useEffect } from 'react'
import './NoticesBoard.css'

function NoticesBoard() {
  const [notices, setNotices] = useState([])
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    loadNotices()
    const interval = setInterval(loadNotices, 3000) // Auto-refresh
    return () => clearInterval(interval)
  }, [])

  const loadNotices = () => {
    const storedNotices = JSON.parse(localStorage.getItem('adminNotices') || '[]')
    setNotices(storedNotices.reverse())
  }

  const filteredNotices = filter === 'all' 
    ? notices 
    : notices.filter(n => n.priority === filter)

  const getNoticeColor = (priority) => {
    switch(priority) {
      case 'high': return '#ff4757'
      case 'medium': return '#ffa502'
      case 'low': return '#2ed573'
      default: return '#666'
    }
  }

  const getPriorityIcon = (priority) => {
    switch(priority) {
      case 'high': return '🔴'
      case 'medium': return '🟡'
      case 'low': return '🟢'
      default: return '⚪'
    }
  }

  return (
    <div className="notices-board">
      <div className="notices-header">
        <h2>📢 Notices & Updates</h2>
        <div className="notice-filters">
          <button 
            className={filter === 'all' ? 'active' : ''}
            onClick={() => setFilter('all')}
          >
            All
          </button>
          <button 
            className={filter === 'high' ? 'active' : ''}
            onClick={() => setFilter('high')}
          >
            Important
          </button>
          <button 
            className={filter === 'medium' ? 'active' : ''}
            onClick={() => setFilter('medium')}
          >
            Medium
          </button>
          <button 
            className={filter === 'low' ? 'active' : ''}
            onClick={() => setFilter('low')}
          >
            Info
          </button>
        </div>
      </div>

      <div className="notices-list">
        {filteredNotices.length === 0 ? (
          <div className="no-notices">
            <p>No notices to display</p>
          </div>
        ) : (
          filteredNotices.map(notice => (
            <div 
              key={notice.id} 
              className={`notice-card notice-${notice.priority}`}
              style={{ borderLeftColor: getNoticeColor(notice.priority) }}
            >
              <div className="notice-header">
                <span className="notice-priority">
                  {getPriorityIcon(notice.priority)} {notice.priority.toUpperCase()}
                </span>
                <span className="notice-date">
                  {new Date(notice.date).toLocaleDateString()}
                </span>
              </div>
              <h3 className="notice-title">{notice.title}</h3>
              <p className="notice-message">{notice.message}</p>
              <span className="notice-by">By: {notice.createdBy}</span>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

export default NoticesBoard
