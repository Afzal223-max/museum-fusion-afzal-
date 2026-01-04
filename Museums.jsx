import { useState } from 'react'
import { museums } from '../data/museums'
import MuseumCard from '../components/MuseumCard'
import './Museums.css'

function Museums({ user }) {
  const [searchTerm, setSearchTerm] = useState('')

  const filteredMuseums = museums.filter(museum =>
    museum.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    museum.city.toLowerCase().includes(searchTerm.toLowerCase()) ||
    museum.state.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="museums-page">
      <div className="museums-header">
        <h1>Museum Directory</h1>
        <p>Discover {museums.length} museums across India</p>
        <div className="search-bar">
          <input
            type="text"
            placeholder="Search museums by name, city, or state..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>
      </div>

      <div className="museums-grid">
        {filteredMuseums.map((museum) => (
          <MuseumCard 
            key={museum.id} 
            museum={museum}
            user={user}
          />
        ))}
      </div>

      {filteredMuseums.length === 0 && (
        <div className="no-results">
          <p>No museums found matching your search.</p>
        </div>
      )}
    </div>
  )
}

export default Museums

