import { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { isAdmin } from '../utils/adminConfig'
import './Groups.css'

function GroupChat({ user }) {
  const { id } = useParams()
  const navigate = useNavigate()
  const [group, setGroup] = useState(null)
  const [message, setMessage] = useState('')
  const messagesEndRef = useRef(null)

  useEffect(() => {
    loadGroup()
    const interval = setInterval(loadGroup, 1000) // Poll for new messages every second
    return () => clearInterval(interval)
  }, [id])

  useEffect(() => {
    scrollToBottom()
  }, [group?.messages])

  const loadGroup = () => {
    const groups = JSON.parse(localStorage.getItem('groups') || '[]')
    const foundGroup = groups.find(g => g.id === id)
    if (foundGroup) {
      // Check if user is member or admin
      const isMember = foundGroup.members.some(m => m.id === user.id)
      const admin = isAdmin(user)
      
      if (!isMember && !admin) {
        navigate('/groups')
        return
      }
      setGroup(foundGroup)
    } else {
      navigate('/groups')
    }
  }

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  const handleSendMessage = (e) => {
    e.preventDefault()
    if (!message.trim()) return

    const newMessage = {
      id: Date.now().toString(),
      senderId: user.id,
      senderName: user.name,
      text: message,
      timestamp: new Date().toISOString()
    }

    const groups = JSON.parse(localStorage.getItem('groups') || '[]')
    const updatedGroups = groups.map(g => {
      if (g.id === id) {
        return {
          ...g,
          messages: [...(g.messages || []), newMessage]
        }
      }
      return g
    })

    localStorage.setItem('groups', JSON.stringify(updatedGroups))
    setGroup(updatedGroups.find(g => g.id === id))
    setMessage('')
  }

  if (!group) return <div>Loading...</div>

  return (
    <div className="group-chat-container">
      <div className="chat-header-section">
        <div style={{display: 'flex', alignItems: 'center'}}>
          <button className="btn-back" onClick={() => navigate('/groups')}>
            ← Back
          </button>
          <div className="chat-header-info">
            <h2>{group.name}</h2>
            <p>{group.description}</p>
          </div>
        </div>
        <div className="chat-members-count">
          {group.members.length} Members
        </div>
      </div>

      <div className="chat-messages-area">
        {group.messages && group.messages.map((msg) => {
          const isOwn = msg.senderId === user.id
          return (
            <div key={msg.id} className={`message-bubble ${isOwn ? 'own' : 'other'}`}>
              <div className="message-sender">{msg.senderName}</div>
              <div className="message-text">{msg.text}</div>
              <span className="message-time">
                {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          )
        })}
        <div ref={messagesEndRef} />
      </div>

      <div className="chat-input-area">
        <form onSubmit={handleSendMessage} style={{display: 'flex', width: '100%', gap: '1rem', alignItems: 'center'}}>
          <input
            type="text"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Type a message..."
            autoFocus
          />
          <button type="submit" className="btn-send">
            <span style={{ transform: 'rotate(-45deg)', display: 'block', marginTop: '-2px', marginLeft: '-2px' }}>➤</span>
          </button>
        </form>
      </div>
    </div>
  )
}

export default GroupChat
