import { useState, useRef, useEffect } from 'react'
import './AIChat.css'

function AIChat() {
  const [messages, setMessages] = useState([
    {
      id: 1,
      text: "Hello! 👋 I'm your Museum AI Assistant. I can help you with information about museums, history, art, and travel recommendations. How can I assist you today?",
      sender: 'bot',
      timestamp: new Date()
    }
  ])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [aiReady, setAiReady] = useState(false)
  const messagesEndRef = useRef(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  useEffect(() => {
    const hasKey = !!import.meta.env.VITE_OPENAI_API_KEY
    setAiReady(hasKey)
  }, [])

  const getRealAIResponse = async (userMessage) => {
    try {
      const apiKey = import.meta.env.VITE_OPENAI_API_KEY
      if (!apiKey) return null
      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: 'gpt-3.5-turbo',
          messages: [
            { role: 'system', content: 'You are a helpful museum assistant for the app MUSEUM FUSION (MADE BY AFZAL). Provide concise, accurate answers about museums, history, art, tickets, locations, and travel tips in India.' },
            { role: 'user', content: userMessage }
          ],
          temperature: 0.7
        })
      })
      const json = await res.json()
      const content = json?.choices?.[0]?.message?.content?.trim()
      return content || null
    } catch {
      return null
    }
  }

  const getAIResponse = (userMessage) => {
    const message = userMessage.toLowerCase()
    
    const responses = {
      'hello|hi|hey': "Hello! Welcome to the Museum Guide. How can I help you explore India's cultural heritage?",
      'museum|museums': "We have an extensive collection of 15+ museums across India. Would you like recommendations based on your interests?",
      'history|ancient|dynasty': "History is fascinating! India has a rich heritage spanning thousands of years. Which period interests you most - Indus Valley, Mughal, Chola, or British era?",
      'art|painting|sculpture': "Art is a beautiful expression of culture. We showcase everything from ancient sculptures to modern installations. What type of art fascinates you?",
      'location|where|near me': "I can help you find museums near you! Which city are you interested in? Delhi, Mumbai, Kolkata, Bangalore, etc.",
      'ticket|price|cost': "Ticket prices vary by museum. Generally, Indian citizens pay ₹20-100, while foreigners pay ₹500-650. Which museum interests you?",
      'time|hours|open': "Most museums open around 10 AM and close by 5-6 PM. They're usually closed on Mondays. Which museum would you like to know about?",
      'quiz|test|learn': "Great! We have interactive heritage quizzes to test your knowledge. Would you like to try one?",
      'certificate': "You can generate personalized certificates after completing quizzes! It's a great way to showcase your learning.",
      'visit|travel|plan': "I'd love to help you plan your museum visits! Tell me which cities you're planning to visit.",
      'help|assist|guide': "I'm here to help! You can ask me about museums, history, art, ticket prices, locations, quizzes, or travel tips.",
      'thank|thanks|thanks you': "You're welcome! Feel free to ask me anything about museums and cultural heritage! 😊",
      'bye|goodbye|quit': "Thank you for using Museum Guide! Don't forget to visit a museum soon. Goodbye! 👋"
    }

    for (const [keyword, response] of Object.entries(responses)) {
      const keywords = keyword.split('|')
      if (keywords.some(kw => message.includes(kw))) {
        return response
      }
    }

    return "That's an interesting question! Could you be more specific? You can ask me about museums, history, art, locations, tickets, quizzes, or travel recommendations."
  }

  const handleSendMessage = (e) => {
    e.preventDefault()
    if (!input.trim()) return

    const userMsg = {
      id: messages.length + 1,
      text: input,
      sender: 'user',
      timestamp: new Date()
    }

    setMessages([...messages, userMsg])
    setInput('')
    setIsLoading(true)

    const respond = async () => {
      let text = null
      if (aiReady) {
        text = await getRealAIResponse(userMsg.text)
      }
      if (!text) {
        text = getAIResponse(userMsg.text)
      }
      const botResponse = {
        id: Date.now(),
        text,
        sender: 'bot',
        timestamp: new Date()
      }
      setMessages(prev => [...prev, botResponse])
      setIsLoading(false)
    }
    respond()
  }

  return (
    <div className="ai-chat-widget">
      <div className="chat-header">
        <div className="chat-header-content">
          <h3>🤖 Museum AI Assistant</h3>
          <p className="chat-status">{aiReady ? 'AI Online' : 'Basic Mode'}</p>
        </div>
      </div>

      <div className="chat-messages">
        {messages.map(msg => (
          <div key={msg.id} className={`message ${msg.sender}`}>
            <div className="message-content">
              {msg.sender === 'bot' && <span className="bot-icon">🤖</span>}
              <p>{msg.text}</p>
              {msg.sender === 'user' && <span className="user-icon">👤</span>}
            </div>
            <span className="message-time">
              {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>
        ))}
        {isLoading && (
          <div className="message bot loading">
            <div className="message-content">
              <span className="bot-icon">🤖</span>
              <div className="typing-indicator">
                <span></span>
                <span></span>
                <span></span>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <form className="chat-input-form" onSubmit={handleSendMessage}>
        <input
          type="text"
          placeholder="Ask about museums, history, art..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={isLoading}
          className="chat-input"
        />
        <button type="submit" disabled={isLoading || !input.trim()} className="send-btn">
          ➤
        </button>
      </form>

      <div className="quick-suggestions">
        <span className="suggestion-label">Quick questions:</span>
        <div className="suggestions">
          <button onClick={() => setInput('Tell me about museums in Delhi')}>
            Museums in Delhi
          </button>
          <button onClick={() => setInput('What are ticket prices?')}>
            Ticket Prices
          </button>
          <button onClick={() => setInput('Help me find a museum near me')}>
            Find Nearby
          </button>
        </div>
      </div>
    </div>
  )
}

export default AIChat
