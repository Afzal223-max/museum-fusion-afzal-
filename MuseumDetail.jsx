import { useParams, useNavigate } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { museums } from '../data/museums'
import './MuseumDetail.css'

function MuseumDetail({ user }) {
  const { id } = useParams()
  const navigate = useNavigate()
  const museum = museums.find(m => m.id === id)
  const [isInWishlist, setIsInWishlist] = useState(false)
  const [isVisited, setIsVisited] = useState(false)

  useEffect(() => {
    if (!museum) return

    if (user) {
      const users = JSON.parse(localStorage.getItem('users') || '[]')
      const currentUser = users.find(u => u.id === user.id)
      
      if (currentUser) {
        setIsInWishlist(currentUser.wishlist?.includes(id) || false)
        setIsVisited(currentUser.visited?.some(v => v.museumId === id) || false)
      }
    }
  }, [id, user, museum])

  if (!museum) {
    return (
      <div className="museum-detail">
        <div className="error-message">Museum not found</div>
      </div>
    )
  }

  const handleWishlist = () => {
    if (!user) {
      navigate('/login')
      return
    }

    const users = JSON.parse(localStorage.getItem('users') || '[]')
    const userIndex = users.findIndex(u => u.id === user.id)
    
    if (userIndex !== -1) {
      if (!users[userIndex].wishlist) users[userIndex].wishlist = []
      
      if (isInWishlist) {
        users[userIndex].wishlist = users[userIndex].wishlist.filter(mid => mid !== id)
        setIsInWishlist(false)
      } else {
        users[userIndex].wishlist.push(id)
        setIsInWishlist(true)
      }
      
      localStorage.setItem('users', JSON.stringify(users))
    }
  }

  const handleMarkVisited = () => {
    if (!user) {
      navigate('/login')
      return
    }

    const users = JSON.parse(localStorage.getItem('users') || '[]')
    const userIndex = users.findIndex(u => u.id === user.id)
    
    if (userIndex !== -1) {
      if (!users[userIndex].visited) users[userIndex].visited = []
      
      if (!isVisited) {
        users[userIndex].visited.push({
          museumId: id,
          date: new Date().toISOString().split('T')[0]
        })
        setIsVisited(true)
      }
      
      localStorage.setItem('users', JSON.stringify(users))
    }
  }

  return (
    <div className="museum-detail">
      <div className="museum-detail-container">
        <button onClick={() => navigate('/museums')} className="back-button">
          ← Back to Museums
        </button>

        <div className="museum-header">
          <div className="museum-icon-large">🏛️</div>
          <div>
            <h1>{museum.name}</h1>
            <p className="museum-location">{museum.city}, {museum.state}</p>
          </div>
        </div>

        <div className="museum-info">
          <div className="info-card">
            <h3>Opening Hours</h3>
            <p>{museum.openingHours}</p>
          </div>
          <div className="info-card">
            <h3>Ticket Price</h3>
            <p>{museum.ticketPrice}</p>
          </div>
        </div>

        <div className="museum-description-full">
          <h2>About</h2>
          <p>{museum.description}</p>
        </div>

        <div className="museum-actions">
          {user ? (
            <>
              <button 
                onClick={handleWishlist}
                className={`action-btn ${isInWishlist ? 'active' : ''}`}
              >
                {isInWishlist ? '✓ In Wishlist' : '+ Add to Wishlist'}
              </button>
              <button 
                onClick={handleMarkVisited}
                className={`action-btn ${isVisited ? 'active' : ''}`}
                disabled={isVisited}
              >
                {isVisited ? '✓ Visited' : 'Mark as Visited'}
              </button>
            </>
          ) : (
            <button onClick={() => navigate('/login')} className="action-btn">
              Login to Track Your Visits
            </button>
          )}
        </div>

        <div className="exhibits-section">
          <h2>Top 5 Exhibits</h2>
          <div className="exhibits-grid">
            {museum.topExhibits.map((exhibit, index) => (
              <div key={index} className="exhibit-card">
                <div className="exhibit-icon">{exhibit.image}</div>
                <h3>{exhibit.name}</h3>
                <p>{exhibit.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default MuseumDetail


