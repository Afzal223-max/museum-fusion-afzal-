import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { museums } from '../data/museums'
import './LocationMap.css'

function LocationMap({ user }) {
  const [userLocation, setUserLocation] = useState(null)
  const [nearbyMuseums, setNearbyMuseums] = useState([])
  const [selectedMuseum, setSelectedMuseum] = useState(null)
  const [mapView, setMapView] = useState('list')

  useEffect(() => {
    getCurrentLocation()
  }, [])

  useEffect(() => {
    if (userLocation) {
      findNearbyMuseums()
    }
  }, [userLocation])

  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude
          })
        },
        (error) => {
          console.error('Error getting location:', error)
          // Default to New Delhi if location access denied
          setUserLocation({ latitude: 28.6139, longitude: 77.2090 })
        }
      )
    } else {
      // Default to New Delhi if geolocation not supported
      setUserLocation({ latitude: 28.6139, longitude: 77.2090 })
    }
  }

  const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371 // Radius of the Earth in km
    const dLat = (lat2 - lat1) * Math.PI / 180
    const dLon = (lon2 - lon1) * Math.PI / 180
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLon/2) * Math.sin(dLon/2)
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a))
    return R * c
  }

  const findNearbyMuseums = () => {
    if (!userLocation) return

    const museumsWithDistance = museums
      .filter(m => m.latitude && m.longitude)
      .map(museum => ({
        ...museum,
        distance: calculateDistance(
          userLocation.latitude,
          userLocation.longitude,
          museum.latitude,
          museum.longitude
        )
      }))
      .sort((a, b) => a.distance - b.distance)
      .slice(0, 10)

    setNearbyMuseums(museumsWithDistance)
  }

  const openInGoogleMaps = (museum) => {
    const url = `https://www.google.com/maps/search/?api=1&query=${museum.latitude},${museum.longitude}`
    window.open(url, '_blank')
  }

  return (
    <div className="location-page">
      <div className="location-container">
        <h1>📍 Museum Locations</h1>
        <p className="location-subtitle">Discover museums near you and explore their locations on the map</p>

        <div className="location-controls">
          <button 
            className={`view-btn ${mapView === 'list' ? 'active' : ''}`}
            onClick={() => setMapView('list')}
          >
            📋 List View
          </button>
          <button 
            className={`view-btn ${mapView === 'map' ? 'active' : ''}`}
            onClick={() => setMapView('map')}
          >
            🗺️ Map View
          </button>
          <button 
            className="view-btn"
            onClick={getCurrentLocation}
          >
            🔄 Refresh Location
          </button>
        </div>

        {userLocation && (
          <div className="user-location-info">
            <p>📍 Your Location: {userLocation.latitude.toFixed(4)}, {userLocation.longitude.toFixed(4)}</p>
          </div>
        )}

        {mapView === 'list' ? (
          <div className="museums-list-view">
            <h2>Museums Near You</h2>
            {nearbyMuseums.length === 0 ? (
              <div className="loading">Loading nearby museums...</div>
            ) : (
              <div className="museums-distance-list">
                {nearbyMuseums.map((museum, index) => (
                  <div 
                    key={museum.id} 
                    className="museum-distance-card"
                    style={{ animationDelay: `${index * 0.1}s` }}
                  >
                    <div className="museum-distance-icon">🏛️</div>
                    <div className="museum-distance-info">
                      <h3>{museum.name}</h3>
                      <p>{museum.city}, {museum.state}</p>
                      <div className="distance-badge">
                        📍 {museum.distance.toFixed(1)} km away
                      </div>
                    </div>
                    <Link 
                      to={`/museums/${museum.id}`}
                      className="view-museum-btn"
                    >
                      View Details
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="map-view-container">
            <h2>Interactive Map</h2>
            <div className="map-wrapper">
              <div className="map-container">
                <div className="map-instructions">
                  <p>📍 Click on any museum below to view its location on Google Maps</p>
                  <p>🗺️ Map shows all {museums.filter(m => m.latitude && m.longitude).length} museums across India</p>
                </div>
                <div className="map-visual">
                  <div className="india-map">
                    {museums.filter(m => m.latitude && m.longitude).map((museum, index) => (
                      <div
                        key={museum.id}
                        className="map-marker"
                        style={{
                          left: `${((museum.longitude - 68) / (97 - 68)) * 100}%`,
                          top: `${((museum.latitude - 6) / (37 - 6)) * 100}%`,
                          animationDelay: `${index * 0.1}s`
                        }}
                        onClick={() => openInGoogleMaps(museum)}
                        title={museum.name}
                      >
                        🏛️
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
            <div className="map-legend">
              <h3>All Museum Locations</h3>
              <div className="museums-grid-map">
                {museums.filter(m => m.latitude && m.longitude).map(museum => (
                  <div 
                    key={museum.id}
                    className="museum-map-item"
                    onClick={() => setSelectedMuseum(museum)}
                  >
                    <span className="museum-map-icon">🏛️</span>
                    <div className="museum-map-info">
                      <strong>{museum.name}</strong>
                      <p>{museum.city}, {museum.state}</p>
                      {userLocation && (
                        <p className="museum-distance">
                          {calculateDistance(
                            userLocation.latitude,
                            userLocation.longitude,
                            museum.latitude,
                            museum.longitude
                          ).toFixed(1)} km away
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {selectedMuseum && (
          <div className="museum-popup" onClick={() => setSelectedMuseum(null)}>
            <div className="museum-popup-content" onClick={(e) => e.stopPropagation()}>
              <button className="close-popup" onClick={() => setSelectedMuseum(null)}>×</button>
              <h2>{selectedMuseum.name}</h2>
              <p>{selectedMuseum.city}, {selectedMuseum.state}</p>
              <p>{selectedMuseum.description}</p>
              <Link 
                to={`/museums/${selectedMuseum.id}`}
                className="view-details-btn"
              >
                View Full Details
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default LocationMap

