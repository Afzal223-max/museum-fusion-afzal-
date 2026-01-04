import { useState, useEffect, useRef } from 'react'
import './ChatBox.css'

function ChatBox({ user }) {
  const [open, setOpen] = useState(() => {
    try { return localStorage.getItem('globalChatOpen') !== 'false' } catch { return true }
  })
  const [messages, setMessages] = useState(() => JSON.parse(localStorage.getItem('globalChatMessages') || '[]'))
  const [input, setInput] = useState('')
  const [minimized, setMinimized] = useState(false)
  const endRef = useRef(null)

  useEffect(() => {
    const onToggle = () => {
      setOpen(localStorage.getItem('globalChatOpen') !== 'false')
    }
    const onMessages = () => {
      setMessages(JSON.parse(localStorage.getItem('globalChatMessages') || '[]'))
    }

    window.addEventListener('chatToggle', onToggle)
    window.addEventListener('chatMessagesUpdated', onMessages)
    return () => {
      window.removeEventListener('chatToggle', onToggle)
      window.removeEventListener('chatMessagesUpdated', onMessages)
    }
  }, [])

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, minimized])

  const sendMessage = (e) => {
    e && e.preventDefault()
    if (!input.trim()) return
    const msg = {
      id: Date.now().toString(),
      sender: user?.name || 'Guest',
      senderId: user?.id || 'guest',
      text: input.trim(),
      time: new Date().toISOString()
    }
    const updated = [...messages, msg]
    localStorage.setItem('globalChatMessages', JSON.stringify(updated))
    setMessages(updated)
    setInput('')
    window.dispatchEvent(new Event('chatMessagesUpdated'))
  }

  const deleteMessage = (id) => {
    const updated = messages.filter(m => m.id !== id)
    localStorage.setItem('globalChatMessages', JSON.stringify(updated))
    setMessages(updated)
    window.dispatchEvent(new Event('chatMessagesUpdated'))
  }

  const toggleOpen = () => {
    const next = !open
    localStorage.setItem('globalChatOpen', next ? 'true' : 'false')
    setOpen(next)
    window.dispatchEvent(new Event('chatToggle'))
  }

  if (!open) return null

  return (
    <div className={`chatbox ${minimized ? 'min' : ''}`}>
      <div className="chat-header">
        <div>💬 Community Chat</div>
        <div className="chat-actions">
          <button onClick={() => setMinimized(!minimized)}>{minimized ? '🔼' : '🔽'}</button>
          <button onClick={() => toggleOpen()}>Close</button>
        </div>
      </div>

      {!minimized && (
        <div className="chat-body">
          <div className="messages">
            {messages.length === 0 ? (
              <div className="no-messages">No messages yet. Say hello!</div>
            ) : (
              messages.map(msg => (
                <div key={msg.id} className={`chat-message ${msg.senderId === user?.id ? 'me' : ''}`}>
                  <div className="chat-meta">
                    <strong>{msg.sender}</strong>
                    <span className="time">{new Date(msg.time).toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'})}</span>
                  </div>
                  <div className="chat-text">{msg.text}</div>
                  {user && user.role === 'admin' && (
                    <div className="admin-msg-actions">
                      <button onClick={() => deleteMessage(msg.id)}>Delete</button>
                    </div>
                  )}
                </div>
              ))
            )}
            <div ref={endRef} />
          </div>

          <form className="chat-input" onSubmit={sendMessage}>
            <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Write a message..." />
            <button type="submit">Send</button>
          </form>
        </div>
      )}
    </div>
  )
}

export default ChatBox
