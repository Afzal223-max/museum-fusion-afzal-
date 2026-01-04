import { useState, useEffect } from 'react'
import './UserDataCollectionModal.css'

function UserDataCollectionModal({ user, onClose }) {
  const [fields, setFields] = useState([])
  const [formData, setFormData] = useState({})
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    const enabled = localStorage.getItem('dataCollectionEnabled') === 'true'
    const storedFields = JSON.parse(localStorage.getItem('dataCollectionFields') || '[]')
    const collectedData = JSON.parse(localStorage.getItem('collectedUserData') || '{}')
    
    // Check if feature enabled, fields exist, and user hasn't submitted yet
    if (enabled && storedFields.length > 0 && !collectedData[user.id]) {
      setFields(storedFields)
      setIsVisible(true)
    }
  }, [user.id])

  const handleInputChange = (fieldLabel, value) => {
    setFormData(prev => ({
      ...prev,
      [fieldLabel]: value
    }))
  }

  const handleFileChange = (fieldLabel, e) => {
    const file = e.target.files[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => {
        setFormData(prev => ({
          ...prev,
          [fieldLabel]: reader.result // Store as Base64
        }))
      }
      reader.readAsDataURL(file)
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    
    // Validate required fields (all fields assumed required for now)
    const missing = fields.filter(f => !formData[f.label])
    if (missing.length > 0) {
      alert(`Please fill in all fields: ${missing.map(f => f.label).join(', ')}`)
      return
    }

    const collectedData = JSON.parse(localStorage.getItem('collectedUserData') || '{}')
    collectedData[user.id] = {
      ...formData,
      submittedAt: new Date().toISOString()
    }
    
    localStorage.setItem('collectedUserData', JSON.stringify(collectedData))
    alert('Thank you! Your details have been submitted.')
    setIsVisible(false)
    if (onClose) onClose()
  }

  if (!isVisible) return null

  return (
    <div className="user-data-modal-overlay">
      <div className="user-data-modal">
        <h2>Update Your Profile</h2>
        <p>The admin requires some additional details from you.</p>
        
        <form onSubmit={handleSubmit}>
          {fields.map(field => (
            <div key={field.id} className="form-group">
              <label>{field.label}</label>
              {field.type === 'file' ? (
                <input 
                  type="file" 
                  accept="image/*"
                  onChange={(e) => handleFileChange(field.label, e)}
                />
              ) : field.type === 'date' ? (
                <input 
                  type="date"
                  value={formData[field.label] || ''}
                  onChange={(e) => handleInputChange(field.label, e.target.value)}
                />
              ) : (
                <input 
                  type={field.type}
                  placeholder={`Enter ${field.label}`}
                  value={formData[field.label] || ''}
                  onChange={(e) => handleInputChange(field.label, e.target.value)}
                />
              )}
            </div>
          ))}
          
          <button type="submit" className="submit-btn">Submit Details</button>
        </form>
      </div>
    </div>
  )
}

export default UserDataCollectionModal
