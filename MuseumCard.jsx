import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { isAdmin } from '../utils/adminConfig'
import './MuseumCard.css'

function MuseumCard({ museum, user }) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0)
  const images = museum.images || [museum.image] || ['https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=800&h=600&fit=crop']

  useEffect(() => {
    if (images.length > 1) {
      const interval = setInterval(() => {
        setCurrentImageIndex((prev) => (prev + 1) % images.length)
      }, 3000)
      return () => clearInterval(interval)
    }
  }, [images.length])

  const handleImageClick = (e) => {
    e.preventDefault()
    if (images.length > 1) {
      setCurrentImageIndex((currentImageIndex + 1) % images.length)
    }
  }

  const cardStyle = {
    background: museum.cardBgColor || undefined,
    color: museum.cardTextColor || undefined
  }

  return (
    <Link to={`/museums/${museum.id}`} className="museum-card-enhanced reveal-on-scroll" style={cardStyle}>
      <div className="museum-image-container">
        <div 
          className="museum-image-slider"
          style={{ transform: `translateX(-${currentImageIndex * 100}%)` }}
        >
          {images.map((img, index) => (
            <img
              key={index}
              src={img}
              alt={museum.name}
              className="museum-image"
              onError={(e) => {
                e.target.src = 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=800&h=600&fit=crop'
              }}
            />
          ))}
        </div>
        {images.length > 1 && (
          <div className="image-indicators">
            {images.map((_, index) => (
              <span
                key={index}
                className={`indicator ${index === currentImageIndex ? 'active' : ''}`}
              />
            ))}
          </div>
        )}
        <div className="museum-badge">
          <span className="badge-icon">🏛️</span>
        </div>
        {museum.rating && (
          <div className="museum-rating">
            <span className="rating-star">⭐</span>
            <span className="rating-value">{museum.rating}</span>
          </div>
        )}
        {user && isAdmin(user) && (
          <button
            className="admin-edit-btn"
            onClick={(e) => {
              e.preventDefault()
              e.stopPropagation()
              try {
                localStorage.setItem('adminEditMuseumId', museum.id)
                window.location.href = '/admin/dashboard'
              } catch (err) {
                console.error(err)
              }
            }}
            title="Edit museum"
          >
            ✏️ Edit
          </button>
        )}
      </div>
      
      <div className="museum-card-content">
        <h3 className="museum-card-title">{museum.name}</h3>
        <p className="museum-card-location">
          <span className="location-icon">📍</span>
          {museum.city}, {museum.state}
        </p>
        
        <div className="museum-stats">
          {museum.visitors && (
            <div className="stat-item">
              <span className="stat-icon">👥</span>
              <span className="stat-value">{museum.visitors}</span>
            </div>
          )}
          {museum.established && (
            <div className="stat-item">
              <span className="stat-icon">📅</span>
              <span className="stat-value">{museum.established}</span>
            </div>
          )}
        </div>

        <p className="museum-card-description">
          {museum.description.substring(0, 120)}...
        </p>

        <div className="museum-card-footer">
          <div className="ticket-info">
            <span className="ticket-icon">🎫</span>
            <span className="ticket-price">{museum.ticketPrice.split('(')[0].trim()}</span>
          </div>
          <div className="view-more">
            View Details →
          </div>
        </div>
      </div>
    </Link>
  )
}

export default MuseumCard


