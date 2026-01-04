import { useState, useEffect } from 'react'
import './AnimatedNotice.css'

function AnimatedNotice(){
  const [visible, setVisible] = useState(false)
  const [notice, setNotice] = useState(null)

  useEffect(() => {
    const handler = (e) => {
      const data = e.detail || e
      setNotice(data)
      setVisible(true)
      // auto hide after 6s
      setTimeout(() => setVisible(false), 6000)
    }

    window.addEventListener('showAnimatedNotice', handler)
    return () => window.removeEventListener('showAnimatedNotice', handler)
  }, [])

  if (!notice) return null

  return (
    <div className={`animated-notice ${visible ? 'show' : ''} ${notice.priority || ''}`}>
      <div className="animated-inner">
        <div className="animated-title">{notice.title}</div>
        <div className="animated-message">{notice.message}</div>
        <div className="animated-meta">{notice.createdBy ? `From: ${notice.createdBy}` : ''}</div>
      </div>
    </div>
  )
}

export default AnimatedNotice
