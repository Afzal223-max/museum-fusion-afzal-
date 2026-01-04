import { useState } from 'react'
import './AQI.css'

function AQI() {
  const [query, setQuery] = useState('Delhi')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [location, setLocation] = useState(null)
  const [aqiData, setAqiData] = useState(null)

  const searchAQI = async (e) => {
    e && e.preventDefault()
    setLoading(true)
    setError(null)
    setAqiData(null)

    try {
      // Geocoding via Open-Meteo to get coordinates
      const geoRes = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=1`)
      const geoJson = await geoRes.json()
      if (!geoJson || !geoJson.results || geoJson.results.length === 0) {
        setError('Location not found')
        setLoading(false)
        return
      }

      const loc = geoJson.results[0]
      setLocation(loc)

      // Use OpenAQ v3 API to get locations near coordinates
      const locationsRes = await fetch(
        `https://api.openaq.org/v3/locations?coordinates=${loc.latitude},${loc.longitude}&radius=10000&limit=5`
      )
      
      if (!locationsRes.ok) {
        throw new Error('OpenAQ API request failed')
      }

      const locationsJson = await locationsRes.json()

      if (!locationsJson.results || locationsJson.results.length === 0) {
        setError('No AQ stations found near this location')
        setLoading(false)
        return
      }

      // Fetch latest measurements for each location found
      const dataPromises = locationsJson.results.map(async (location) => {
        try {
          // Create a map of sensor ID to parameter info
          const sensorMap = {}
          if (location.sensors) {
            location.sensors.forEach(s => {
              sensorMap[s.id] = s.parameter
            })
          }

          const latestRes = await fetch(`https://api.openaq.org/v3/locations/${location.id}/latest`)
          const latestJson = await latestRes.json()
          
          if (!latestJson.results || latestJson.results.length === 0) return null

          const measurements = latestJson.results.map(m => {
            const param = sensorMap[m.sensorsId]
            return {
              parameter: param ? (param.displayName || param.name) : 'Unknown',
              value: m.value,
              unit: param ? param.units : '',
              lastUpdated: m.datetime.local || m.datetime.utc
            }
          })

          return {
            location: location.name,
            city: location.locality || location.name,
            country: location.country.code,
            coords: location.coordinates,
            measurements: measurements
          }
        } catch (err) {
          console.error('Error fetching details for location:', location.id, err)
          return null
        }
      })

      const results = (await Promise.all(dataPromises)).filter(r => r !== null && r.measurements.length > 0)

      if (results.length === 0) {
        setError('No recent AQ data available for this location')
      } else {
        setAqiData(results)
      }
    } catch (err) {
      console.error(err)
      setError('Failed to fetch AQI data. Please try again later.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="aqi-page">
      <div className="aqi-container">
        <h1>🌫️ Air Quality (AQI)</h1>
        <p className="subtitle">Find air quality measurements near a city (using OpenAQ)</p>

        <form className="search-form" onSubmit={searchAQI}>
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

        {aqiData && aqiData.length > 0 && (
          <div className="aqi-results">
            {aqiData.map((r, idx) => (
              <div key={idx} className="aqi-card">
                <h4>{r.location} — {r.city}, {r.country}</h4>
                <div className="measurements">
                  {r.measurements.map((m, i) => (
                    <div className="measure" key={i}>
                      <div className="param">{m.parameter.toUpperCase()}</div>
                      <div className="value">{m.value} {m.unit}</div>
                      <div className="last">Last: {new Date(m.lastUpdated).toLocaleString()}</div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="tips">
          <h4>Note</h4>
          <p>OpenAQ provides station measurements (PM2.5, PM10, NO2, etc.). This is not a single AQI index but raw pollutant readings.</p>
        </div>
      </div>
    </div>
  )
}

export default AQI
