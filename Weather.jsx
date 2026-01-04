import { useState } from 'react'
import './Weather.css'

function Weather() {
  const [query, setQuery] = useState('Delhi')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [location, setLocation] = useState(null)
  const [weather, setWeather] = useState(null)

  const searchWeather = async (e) => {
    e && e.preventDefault()
    setLoading(true)
    setError(null)
    setWeather(null)

    try {
      // Geocoding via Open-Meteo Geocoding
      const geoRes = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=1`)
      const geoJson = await geoRes.json()
      if (!geoJson || !geoJson.results || geoJson.results.length === 0) {
        setError('Location not found')
        setLoading(false)
        return
      }

      const loc = geoJson.results[0]
      setLocation(loc)

      // Fetch current weather from Open-Meteo
      const weatherRes = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${loc.latitude}&longitude=${loc.longitude}&current_weather=true&timezone=auto`
      )
      const weatherJson = await weatherRes.json()
      setWeather(weatherJson.current_weather || null)
    } catch (err) {
      setError('Failed to fetch weather')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="weather-page">
      <div className="weather-container">
        <h1>🌤️ Weather Lookup</h1>
        <p className="subtitle">Search a city to see current weather (using Open-Meteo)</p>

        <form className="search-form" onSubmit={searchWeather}>
          <input
            type="text"
            placeholder="Enter city name (e.g., Delhi, Mumbai)"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="search-input"
          />
          <button className="search-btn" type="submit" disabled={loading}>
            {loading ? 'Searching...' : 'Search'}
          </button>
        </form>

        {error && <div className="error">{error}</div>}

        {location && (
          <div className="location-card">
            <h3>{location.name}, {location.country}</h3>
            <p className="location-sub">Lat: {location.latitude.toFixed(3)}, Lon: {location.longitude.toFixed(3)}</p>
          </div>
        )}

        {weather && (
          <div className="weather-card">
            <div className="weather-main">
              <div className="temp">{weather.temperature}°C</div>
              <div className="details">
                <div>Wind: {weather.windspeed} km/h</div>
                <div>Wind Dir: {weather.winddirection}°</div>
                <div>Weather Code: {weather.weathercode}</div>
              </div>
            </div>
            <div className="weather-note">Data provided by Open-Meteo</div>
          </div>
        )}

        <div className="tips">
          <h4>Tip</h4>
          <p>For best results, use city names (e.g., "Delhi") or coordinates like "28.6,77.2".</p>
        </div>
      </div>
    </div>
  )
}

export default Weather
