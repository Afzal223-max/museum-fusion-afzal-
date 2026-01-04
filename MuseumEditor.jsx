import { useState, useEffect } from 'react'
import './MuseumEditor.css'

function MuseumEditor({ cardStyle = 'modern' }) {
  const [museums, setMuseums] = useState([])
  const [selectedMuseum, setSelectedMuseum] = useState(null)
  const [editMode, setEditMode] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    city: '',
    state: '',
    image: '',
    description: '',
    ticketPrice: '',
    openingHours: '',
    rating: 0,
    visitors: ''
  })

  useEffect(() => {
    loadMuseums()
    // If admin clicked edit on a museum card, preselect it
    const editId = localStorage.getItem('adminEditMuseumId')
    if (editId) {
      const stored = JSON.parse(localStorage.getItem('museums') || '[]')
      const found = stored.find(m => m.id === editId)
      if (found) {
        setSelectedMuseum(found)
        setFormData(found)
        setEditMode(false)
      }
      localStorage.removeItem('adminEditMuseumId')
    }
  }, [])

  const loadMuseums = () => {
    const museumData = JSON.parse(localStorage.getItem('museums') || '[]')
    if (museumData.length === 0) {
      // Load default museums from data
      fetch('/src/data/museums.js')
        .then(res => res.json())
        .catch(() => {
          setMuseums([])
        })
    } else {
      setMuseums(museumData)
    }
  }

  const handleSelectMuseum = (museum) => {
    setSelectedMuseum(museum)
    setFormData(museum)
    setEditMode(false)
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleSaveMuseum = () => {
    const updatedMuseums = museums.map(m => 
      m.id === formData.id ? formData : m
    )
    setMuseums(updatedMuseums)
    localStorage.setItem('museums', JSON.stringify(updatedMuseums))
    setEditMode(false)
    alert('Museum updated successfully!')
  }

  const handleAddNewMuseum = () => {
    const newMuseum = {
      id: Date.now().toString(),
      name: '',
      city: '',
      state: '',
      image: '',
      images: [],
      description: '',
      ticketPrice: '',
      openingHours: '',
      rating: 0,
      visitors: '',
      topExhibits: []
    }
    setFormData(newMuseum)
    setSelectedMuseum(newMuseum)
    setEditMode(true)
  }

  const handleCreateMuseum = () => {
    const newMuseum = {
      ...formData,
      id: formData.id || Date.now().toString(),
      images: formData.image ? [formData.image] : [],
      topExhibits: []
    }
    const updatedMuseums = [...museums, newMuseum]
    setMuseums(updatedMuseums)
    localStorage.setItem('museums', JSON.stringify(updatedMuseums))
    setEditMode(false)
    setSelectedMuseum(null)
    setFormData({})
    alert('Museum created successfully!')
  }

  const handleDeleteMuseum = (id) => {
    if (window.confirm('Are you sure you want to delete this museum?')) {
      const updatedMuseums = museums.filter(m => m.id !== id)
      setMuseums(updatedMuseums)
      localStorage.setItem('museums', JSON.stringify(updatedMuseums))
      setSelectedMuseum(null)
      alert('Museum deleted!')
    }
  }

  return (
    <div className="museum-editor">
      <div className="editor-header">
        <h2>🏛️ Museum Management</h2>
        <button className="btn-add-museum" onClick={handleAddNewMuseum}>
          + Add New Museum
        </button>
      </div>

      <div className="editor-layout">
        <div className="museums-list-panel">
          <h3>Museums List</h3>
          <div className="museums-list">
            {museums.length === 0 ? (
              <p className="no-museums">No museums yet</p>
            ) : (
              museums.map(museum => (
                <div
                  key={museum.id}
                  className={`museum-list-item ${cardStyle} ${selectedMuseum?.id === museum.id ? 'active' : ''}`}
                  onClick={() => handleSelectMuseum(museum)}
                >
                  <div className="museum-list-info">
                    <h4>{museum.name}</h4>
                    <p>{museum.city}, {museum.state}</p>
                  </div>
                  <span className="rating">⭐ {museum.rating || 0}</span>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="museum-editor-panel">
          {selectedMuseum ? (
            <div className="editor-form">
              <div className="form-header">
                <h3>{editMode ? 'Edit Museum' : 'View Museum'}</h3>
                {!editMode && (
                  <div className="form-actions">
                    <button className="btn-edit" onClick={() => setEditMode(true)}>
                      ✏️ Edit
                    </button>
                    <button className="btn-delete" onClick={() => handleDeleteMuseum(selectedMuseum.id)}>
                      🗑️ Delete
                    </button>
                  </div>
                )}
              </div>

              {editMode ? (
                <form className="edit-form">
                  <div className="form-group">
                    <label>Museum Name *</label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name || ''}
                      onChange={handleInputChange}
                      placeholder="Museum name"
                      required
                    />
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label>City *</label>
                      <input
                        type="text"
                        name="city"
                        value={formData.city || ''}
                        onChange={handleInputChange}
                        placeholder="City"
                      />
                    </div>
                    <div className="form-group">
                      <label>State *</label>
                      <input
                        type="text"
                        name="state"
                        value={formData.state || ''}
                        onChange={handleInputChange}
                        placeholder="State"
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label>Image URL</label>
                    <input
                      type="url"
                      name="image"
                      value={formData.image || ''}
                      onChange={handleInputChange}
                      placeholder="https://example.com/image.jpg"
                    />
                    {formData.image && (
                      <img src={formData.image} alt="preview" className="image-preview" />
                    )}
                  </div>

                  <div className="form-group">
                    <label>Description</label>
                    <textarea
                      name="description"
                      value={formData.description || ''}
                      onChange={handleInputChange}
                      placeholder="Museum description"
                      rows="4"
                    />
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label>Ticket Price</label>
                      <input
                        type="text"
                        name="ticketPrice"
                        value={formData.ticketPrice || ''}
                        onChange={handleInputChange}
                        placeholder="₹20 (Indians), ₹650 (Foreigners)"
                      />
                    </div>
                    <div className="form-group">
                      <label>Rating</label>
                      <input
                        type="number"
                        name="rating"
                        value={formData.rating || 0}
                        onChange={handleInputChange}
                        min="0"
                        max="5"
                        step="0.1"
                      />
                    </div>
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label>Card Background Color</label>
                      <input
                        type="color"
                        name="cardBgColor"
                        value={formData.cardBgColor || '#ffffff'}
                        onChange={handleInputChange}
                      />
                    </div>
                    <div className="form-group">
                      <label>Card Text Color</label>
                      <input
                        type="color"
                        name="cardTextColor"
                        value={formData.cardTextColor || '#000000'}
                        onChange={handleInputChange}
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label>Opening Hours</label>
                    <input
                      type="text"
                      name="openingHours"
                      value={formData.openingHours || ''}
                      onChange={handleInputChange}
                      placeholder="10:00 AM - 6:00 PM"
                    />
                  </div>

                  <div className="form-actions-bottom">
                    <button
                      type="button"
                      className="btn-save"
                      onClick={formData.id && museums.some(m => m.id === formData.id) ? handleSaveMuseum : handleCreateMuseum}
                    >
                      ✅ Save Changes
                    </button>
                    <button
                      type="button"
                      className="btn-cancel"
                      onClick={() => {
                        setEditMode(false)
                        setFormData(selectedMuseum)
                      }}
                    >
                      ❌ Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <div className="museum-view">
                  {selectedMuseum.image && (
                    <img src={selectedMuseum.image} alt={selectedMuseum.name} className="museum-main-image" />
                  )}
                  <h2>{selectedMuseum.name}</h2>
                  <div className="info-row">
                    <span>📍 {selectedMuseum.city}, {selectedMuseum.state}</span>
                    <span>⭐ {selectedMuseum.rating}/5</span>
                  </div>
                  <p className="description">{selectedMuseum.description}</p>
                  <div className="info-details">
                    <div className="info-item">
                      <span className="label">🎫 Ticket Price:</span>
                      <span>{selectedMuseum.ticketPrice}</span>
                    </div>
                    <div className="info-item">
                      <span className="label">🕐 Opening Hours:</span>
                      <span>{selectedMuseum.openingHours}</span>
                    </div>
                    <div className="info-item">
                      <span className="label">👥 Visitors:</span>
                      <span>{selectedMuseum.visitors}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="no-selection">
              <p>Select a museum or create a new one to get started</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default MuseumEditor
