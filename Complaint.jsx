import { useState } from 'react'
import './Complaint.css'

function Complaint(){
  const [form, setForm] = useState({ name: '', email: '', userId: '', subject: '', message: '' })

  const handleChange = (e) => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))

  const handleSubmit = (e) => {
    e.preventDefault()
    const complaints = JSON.parse(localStorage.getItem('complaints') || '[]')
    const c = { id: Date.now().toString(), ...form, date: new Date().toISOString(), status: 'open', isNew: true }
    complaints.unshift(c)
    localStorage.setItem('complaints', JSON.stringify(complaints))
    // notify any open admin dashboard/listeners
    try {
      window.dispatchEvent(new CustomEvent('complaintSubmitted', { detail: c }))
    } catch (err) {
      // ignore in older browsers
    }
    // also set a simple flag for persistence
    localStorage.setItem('latestComplaint', JSON.stringify(c))
    alert('Complaint submitted. Our admin will review it.')
    setForm({ name: '', email: '', userId: '', subject: '', message: '' })
  }

  return (
    <div className="complaint-page">
      <h2>Submit a Complaint</h2>
      <form className="complaint-form" onSubmit={handleSubmit}>
        <input name="name" placeholder="Your name" value={form.name} onChange={handleChange} />
        <input name="email" placeholder="Your email" value={form.email} onChange={handleChange} />
        <input name="userId" placeholder="User ID (optional)" value={form.userId} onChange={handleChange} />
        <input name="subject" placeholder="Subject" value={form.subject} onChange={handleChange} required />
        <textarea name="message" placeholder="Describe your complaint" value={form.message} onChange={handleChange} required rows="6" />
        <button type="submit" className="submit-btn">Submit Complaint</button>
      </form>
    </div>
  )
}

export default Complaint
