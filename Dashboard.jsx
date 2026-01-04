import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { museums } from '../data/museums'
import { getUserLogs, logActivity } from '../utils/logger'
import UserDataCollectionModal from '../components/UserDataCollectionModal'
import './Dashboard.css'

function Dashboard({ user }) {
  const [userData, setUserData] = useState(null)
  const [activeTab, setActiveTab] = useState('wishlist')
  const [reviewForm, setReviewForm] = useState({ museumId: '', rating: 5, notes: '' })
  const [userLogs, setUserLogs] = useState([])
  const [profileForm, setProfileForm] = useState({ name: '', password: '', newPassword: '' })
  const [profileMsg, setProfileMsg] = useState('')
  const [itinerary, setItinerary] = useState(null)
  const [planForm, setPlanForm] = useState({ city: '', days: 2 })
  const [savedItineraries, setSavedItineraries] = useState(() => {
    try {
      const users = JSON.parse(localStorage.getItem('users') || '[]')
      const currentUser = users.find(u => u.id === user.id)
      return currentUser?.itineraries || []
    } catch { return [] }
  })

  useEffect(() => {
    const users = JSON.parse(localStorage.getItem('users') || '[]')
    const currentUser = users.find(u => u.id === user.id)
    if (currentUser) {
      setUserData(currentUser)
      setProfileForm({ ...profileForm, name: currentUser.name })
    }
    setUserLogs(getUserLogs(user.id).reverse())
  }, [user.id])

  const notices = (() => {
    if (!userData?.notices) return []
    const allNotices = JSON.parse(localStorage.getItem('adminNotices') || '[]')
    const userNoticeIds = userData.notices || []
    const allUserNotices = JSON.parse(localStorage.getItem('adminNotices') || '[]').filter(n => n.targetUser === 'all')
    return [...allNotices.filter(n => userNoticeIds.includes(n.id)), ...allUserNotices]
      .filter((v, i, a) => a.findIndex(n => n.id === v.id) === i)
      .sort((a, b) => new Date(b.date) - new Date(a.date))
  })()

  const wishlistMuseums = userData?.wishlist?.map(id => museums.find(m => m.id === id)).filter(Boolean) || []
  const visitedMuseums = userData?.visited?.map(visit => {
    const museum = museums.find(m => m.id === visit.museumId)
    return museum ? { ...museum, visitDate: visit.date } : null
  }).filter(Boolean) || []
  const reviews = userData?.reviews || []
  const visitedIds = new Set(visitedMuseums.map(v => v.id))
  const recommended = museums.filter(m => !visitedIds.has(m.id)).sort((a,b)=> (b.rating||0)-(a.rating||0)).slice(0,5)
  const badges = (() => {
    const arr = []
    const v = visitedMuseums.length
    const r = reviews.length
    const q = (userData?.quizScores?.length)||0
    if (v >= 1) arr.push({ label: 'Explorer', emoji: '🧭' })
    if (v >= 5) arr.push({ label: 'Trailblazer', emoji: '🥇' })
    if (r >= 1) arr.push({ label: 'Reviewer', emoji: '📝' })
    if (r >= 5) arr.push({ label: 'Critic', emoji: '🏆' })
    if (q >= 1) arr.push({ label: 'Quiz Taker', emoji: '🧠' })
    if (q >= 3) arr.push({ label: 'Quiz Master', emoji: '🎓' })
    return arr.slice(0, 4)
  })()
  const myComplaints = (() => {
    try {
      const cs = JSON.parse(localStorage.getItem('complaints') || '[]')
      return cs.filter(c => (c.userId && c.userId === user.id) || (c.email && c.email === userData.email))
        .sort((a,b)=> new Date(b.date) - new Date(a.date))
    } catch { return [] }
  })()

  const handleAddReview = (e) => {
    e.preventDefault()
    if (!reviewForm.museumId || !reviewForm.notes) return

    const users = JSON.parse(localStorage.getItem('users') || '[]')
    const userIndex = users.findIndex(u => u.id === user.id)
    
    if (userIndex !== -1) {
      if (!users[userIndex].reviews) users[userIndex].reviews = []
      
      const newReview = {
        museumId: reviewForm.museumId,
        rating: reviewForm.rating,
        notes: reviewForm.notes,
        date: new Date().toISOString().split('T')[0],
        status: 'pending'
      }
      users[userIndex].reviews.push(newReview)
      const pending = JSON.parse(localStorage.getItem('pendingReviews') || '[]')
      pending.unshift({ id: Date.now().toString(), userId: user.id, userName: user.name, ...newReview })
      localStorage.setItem('pendingReviews', JSON.stringify(pending))
      
      localStorage.setItem('users', JSON.stringify(users))
      setUserData(users[userIndex])
      setReviewForm({ museumId: '', rating: 5, notes: '' })
      logActivity(user.id, user.name, 'REVIEW', `Reviewed museum ID: ${reviewForm.museumId}`)
      // Update logs view
      setUserLogs(getUserLogs(user.id).reverse())
      alert('Review submitted and awaits admin approval')
    }
  }

  const handleUpdateProfile = (e) => {
    e.preventDefault()
    setProfileMsg('')
    const users = JSON.parse(localStorage.getItem('users') || '[]')
    const userIndex = users.findIndex(u => u.id === user.id)

    if (userIndex === -1) return

    if (profileForm.password && profileForm.password !== users[userIndex].password) {
      setProfileMsg('Current password incorrect')
      return
    }

    const updatedUser = { ...users[userIndex], name: profileForm.name }
    if (profileForm.newPassword) {
      updatedUser.password = profileForm.newPassword
    }

    users[userIndex] = updatedUser
    localStorage.setItem('users', JSON.stringify(users))
    setUserData(updatedUser)
    setProfileMsg('Profile updated successfully!')
    logActivity(user.id, updatedUser.name, 'PROFILE_UPDATE', 'Updated profile details')
    setProfileForm(prev => ({ ...prev, password: '', newPassword: '' }))
    
    // Update local storage user session if name changed
    const sessionUser = JSON.parse(localStorage.getItem('currentUser'))
    if (sessionUser) {
      localStorage.setItem('currentUser', JSON.stringify({ ...sessionUser, name: updatedUser.name }))
    }
  }

  const getMuseumName = (museumId) => {
    return museums.find(m => m.id === museumId)?.name || 'Unknown Museum'
  }

  if (!userData) return <div>Loading...</div>

  return (
    <div className="dashboard">
      <div className="dashboard-container">
        <UserDataCollectionModal user={user} onClose={() => setUserData(current => ({...current}))} />
        <header className="dashboard-header">
          <h1>Welcome back, {userData.name}!</h1>
          <p>Member since {new Date(userData.joinedDate || Date.now()).toLocaleDateString()}</p>
          {badges.length > 0 && (
            <div style={{display:'flex', gap:'8px', flexWrap:'wrap', marginTop:'8px'}}>
              {badges.map(b=>(
                <span key={b.label} style={{background:'#eef', color:'#334', padding:'6px 10px', borderRadius:'999px', fontSize:'0.85rem', display:'inline-flex', alignItems:'center', gap:'6px'}}>
                  <span>{b.emoji}</span>
                  <span>{b.label}</span>
                </span>
              ))}
            </div>
          )}
        </header>

        <div className="dashboard-tabs">
          <button 
            className={`tab ${activeTab === 'wishlist' ? 'active' : ''}`}
            onClick={() => setActiveTab('wishlist')}
          >
            Wishlist ({wishlistMuseums.length})
          </button>
          <button 
            className={`tab ${activeTab === 'visited' ? 'active' : ''}`}
            onClick={() => setActiveTab('visited')}
          >
            Visited Log ({visitedMuseums.length})
          </button>
          <button 
            className={`tab ${activeTab === 'reviews' ? 'active' : ''}`}
            onClick={() => setActiveTab('reviews')}
          >
            Review Diary ({reviews.length})
          </button>
          <button 
            className={`tab ${activeTab === 'notices' ? 'active' : ''}`}
            onClick={() => setActiveTab('notices')}
          >
            📢 Notices ({notices.length})
          </button>
          <button 
            className={`tab ${activeTab === 'activity' ? 'active' : ''}`}
            onClick={() => setActiveTab('activity')}
          >
            🕒 Activity
          </button>
          <button 
            className={`tab ${activeTab === 'profile' ? 'active' : ''}`}
            onClick={() => setActiveTab('profile')}
          >
            ⚙️ Profile
          </button>
          <button 
            className={`tab ${activeTab === 'recommendations' ? 'active' : ''}`}
            onClick={() => setActiveTab('recommendations')}
          >
            ⭐ Recommendations
          </button>
          <button 
            className={`tab ${activeTab === 'planner' ? 'active' : ''}`}
            onClick={() => setActiveTab('planner')}
          >
            🗓️ Itinerary
          </button>
          <button 
            className={`tab ${activeTab === 'itineraries' ? 'active' : ''}`}
            onClick={() => setActiveTab('itineraries')}
          >
            📚 Saved Itineraries ({savedItineraries.length})
          </button>
          <button 
            className={`tab ${activeTab === 'complaints' ? 'active' : ''}`}
            onClick={() => setActiveTab('complaints')}
          >
            📝 My Complaints ({myComplaints.length})
          </button>
        </div>

        <div className="dashboard-content">
          {activeTab === 'wishlist' && (
            <div className="tab-content">
              <h2>Museums I Want to Visit</h2>
              {wishlistMuseums.length === 0 ? (
                <div className="empty-state">
                  <p>Your wishlist is empty. Explore museums to add some!</p>
                  <Link to="/museums" className="btn-primary">Explore Museums</Link>
                </div>
              ) : (
                <div className="museum-grid">
                  {wishlistMuseums.map(museum => (
                    <div key={museum.id} className="museum-card-mini">
                      <img src={museum.image} alt={museum.name} />
                      <div className="card-info">
                        <h3>{museum.name}</h3>
                        <p>{museum.location}</p>
                        <Link to={`/museums/${museum.id}`} className="btn-small">View Details</Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'visited' && (
            <div className="tab-content">
              <h2>My Visited Museums</h2>
              {visitedMuseums.length === 0 ? (
                <div className="empty-state">
                  <p>You haven't marked any museums as visited yet.</p>
                  <Link to="/museums" className="btn-primary">Explore Museums</Link>
                </div>
              ) : (
                <div className="visited-list">
                  {visitedMuseums.map((museum, idx) => (
                    <div key={idx} className="visited-item">
                      <div className="visited-info">
                        <h3>{museum.name}</h3>
                        <p>Visited on: {new Date(museum.visitDate).toLocaleDateString()}</p>
                      </div>
                      <Link to={`/museums/${museum.id}`} className="btn-small">Visit Again</Link>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'reviews' && (
            <div className="tab-content">
              <h2>My Review Diary</h2>
              <div className="review-form-container">
                <h3>Write a New Review</h3>
                <form onSubmit={handleAddReview} className="review-form">
                  <select 
                    value={reviewForm.museumId} 
                    onChange={(e) => setReviewForm({...reviewForm, museumId: e.target.value})}
                    required
                  >
                    <option value="">Select a Museum</option>
                    {museums.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                  </select>
                  <div className="rating-input">
                    <label>Rating:</label>
                    <input 
                      type="number" 
                      min="1" 
                      max="5" 
                      value={reviewForm.rating}
                      onChange={(e) => setReviewForm({...reviewForm, rating: parseInt(e.target.value)})}
                    />
                    <span>⭐</span>
                  </div>
                  <textarea 
                    placeholder="Write your experience..."
                    value={reviewForm.notes}
                    onChange={(e) => setReviewForm({...reviewForm, notes: e.target.value})}
                    required
                  ></textarea>
                  <button type="submit" className="btn-primary">Save Review</button>
                </form>
              </div>

              <div className="reviews-list">
                {reviews.length === 0 ? (
                  <p className="no-reviews">No reviews written yet.</p>
                ) : (
                  reviews.map((review, idx) => (
                    <div key={idx} className="review-item">
                      <div className="review-header">
                        <h4>{getMuseumName(review.museumId)}</h4>
                        <div className="stars">{'⭐'.repeat(review.rating)}</div>
                      </div>
                      <p className="review-date">{new Date(review.date).toLocaleDateString()}</p>
                      <p className="review-notes">{review.notes}</p>
                      {review.status && <p className={`review-status ${review.status}`}>{review.status === 'approved' ? 'Approved' : review.status === 'rejected' ? 'Rejected' : 'Pending Approval'}</p>}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {activeTab === 'notices' && (
            <div className="tab-content">
              <h2>📢 Important Notices</h2>
              {notices.length === 0 ? (
                <p className="empty-text">No new notices for you.</p>
              ) : (
                <div className="notices-list">
                  {notices.map(notice => (
                    <div key={notice.id} className={`notice-card ${notice.priority}`}>
                      <div className="notice-header">
                        <h3>{notice.title}</h3>
                        <span className="notice-date">{new Date(notice.date).toLocaleDateString()}</span>
                      </div>
                      <p>{notice.message}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'activity' && (
            <div className="tab-content">
              <h2>🕒 Recent Activity</h2>
              {userLogs.length > 0 && (
                <div style={{display:'flex', justifyContent:'flex-end', marginBottom:'10px'}}>
                  <button className="btn-secondary" onClick={()=>{
                    const header = ['Time','Action','Details']
                    const rows = userLogs.map(l => [
                      new Date(l.timestamp).toLocaleString(),
                      (l.action||'').toString().replaceAll(',', ';'),
                      (l.details||'').toString().replaceAll(',', ';')
                    ])
                    const csv = [header, ...rows].map(r => r.join(',')).join('\n')
                    const blob = new Blob([csv], { type: 'text/csv' })
                    const url = window.URL.createObjectURL(blob)
                    const a = document.createElement('a')
                    a.href = url
                    a.download = `activity_${userData.name.replaceAll(' ','_')}.csv`
                    a.click()
                  }}>Export Activity CSV</button>
                </div>
              )}
              {userLogs.length === 0 ? (
                <p className="empty-text">No activity recorded yet.</p>
              ) : (
                <div className="activity-list">
                  {userLogs.map(log => (
                    <div key={log.id} className="activity-item">
                      <span className="activity-time">{new Date(log.timestamp).toLocaleString()}</span>
                      <span className="activity-action">{log.action}</span>
                      <span className="activity-details">{log.details}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'profile' && (
            <div className="tab-content">
              <h2>⚙️ Edit Profile</h2>
              <form onSubmit={handleUpdateProfile} className="profile-form">
                {profileMsg && <div className={`msg ${profileMsg.includes('success') ? 'success' : 'error'}`}>{profileMsg}</div>}
                <div className="form-group">
                  <label>Display Name</label>
                  <input 
                    type="text" 
                    value={profileForm.name} 
                    onChange={(e) => setProfileForm({...profileForm, name: e.target.value})}
                    required 
                  />
                </div>
                <div className="form-group">
                  <label>New Password (leave blank to keep current)</label>
                  <input 
                    type="password" 
                    value={profileForm.newPassword} 
                    onChange={(e) => setProfileForm({...profileForm, newPassword: e.target.value})} 
                  />
                </div>
                <div className="form-group">
                  <label>Current Password (required to save changes)</label>
                  <input 
                    type="password" 
                    value={profileForm.password} 
                    onChange={(e) => setProfileForm({...profileForm, password: e.target.value})}
                    required={!!profileForm.newPassword} 
                  />
                </div>
                <button type="submit" className="btn-primary">Update Profile</button>
              </form>
            </div>
          )}

          {activeTab === 'recommendations' && (
            <div className="tab-content">
              <h2>Recommended For You</h2>
              {recommended.length === 0 ? (
                <p className="empty-text">No recommendations available.</p>
              ) : (
                <div className="museum-grid">
                  {recommended.map(museum => (
                    <div key={museum.id} className="museum-card-mini">
                      <img src={museum.image} alt={museum.name} />
                      <div className="card-info">
                        <h3>{museum.name}</h3>
                        <p>{museum.city}, {museum.state}</p>
                        <Link to={`/museums/${museum.id}`} className="btn-small">View Details</Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'planner' && (
            <div className="tab-content">
              <h2>Trip Itinerary Planner</h2>
              <form onSubmit={(e)=>{e.preventDefault();}}>
                <div className="form-row">
                  <div className="form-group">
                    <label>City</label>
                    <input type="text" value={planForm.city} onChange={(e)=>setPlanForm({...planForm, city: e.target.value})} placeholder="Delhi" />
                  </div>
                  <div className="form-group">
                    <label>Days</label>
                    <input type="number" min="1" max="7" value={planForm.days} onChange={(e)=>setPlanForm({...planForm, days: parseInt(e.target.value||'1')})} />
                  </div>
                </div>
                <button className="btn-primary" onClick={async ()=>{
                  const hasKey = !!import.meta.env.VITE_OPENAI_API_KEY
                  const city = planForm.city || 'Delhi'
                  const days = planForm.days || 2
                  if (hasKey) {
                    try {
                      const res = await fetch('https://api.openai.com/v1/chat/completions', {
                        method: 'POST',
                        headers: {
                          'Content-Type': 'application/json',
                          'Authorization': `Bearer ${import.meta.env.VITE_OPENAI_API_KEY}`
                        },
                        body: JSON.stringify({
                          model: 'gpt-3.5-turbo',
                          messages: [
                            { role: 'system', content: 'Plan concise day-wise museum itinerary in India.' },
                            { role: 'user', content: `Plan a ${days}-day museum itinerary in ${city} using popular museums. Keep each day short with 2-3 museums and tips.` }
                          ]
                        })
                      })
                      const json = await res.json()
                      const content = json?.choices?.[0]?.message?.content || ''
                      setItinerary({ city, days, content })
                      return
                    } catch {}
                  }
                  const cityMuseums = museums.filter(m => (m.city||'').toLowerCase().includes(city.toLowerCase()))
                  const picks = cityMuseums.slice(0, days*2)
                  const lines = []
                  for (let d=1; d<=days; d++){
                    const segment = picks.slice((d-1)*2, (d-1)*2 + 2).map(m=>m.name).join(', ')
                    lines.push(`Day ${d}: ${segment || 'Explore local galleries and heritage walks'}`)
                  }
                  setItinerary({ city, days, content: lines.join('\n') })
                }}>Generate Itinerary</button>
              </form>
              {itinerary && (
                <div className="itinerary-result" style={{marginTop:'1rem', background:'#f8f9fa', padding:'1rem', borderRadius:'8px', whiteSpace:'pre-line'}}>
                  <h3>{itinerary.city} · {itinerary.days} days</h3>
                  <div>{itinerary.content}</div>
                  <div style={{marginTop:'0.8rem', display:'flex', gap:'0.5rem'}}>
                    <button className="btn-secondary" onClick={()=>{
                      try {
                        const users = JSON.parse(localStorage.getItem('users') || '[]')
                        const idx = users.findIndex(u => u.id === user.id)
                        if (idx !== -1){
                          const entry = { id: Date.now().toString(), ...itinerary, savedAt: new Date().toISOString() }
                          users[idx].itineraries = [...(users[idx].itineraries||[]), entry]
                          localStorage.setItem('users', JSON.stringify(users))
                          setSavedItineraries(users[idx].itineraries)
                          alert('Itinerary saved')
                        }
                      } catch {}
                    }}>Save Itinerary</button>
                    <button className="btn-danger" onClick={()=>setItinerary(null)}>Clear</button>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'itineraries' && (
            <div className="tab-content">
              <h2>My Saved Itineraries</h2>
              {savedItineraries.length === 0 ? (
                <p className="empty-text">No itineraries saved yet.</p>
              ) : (
                <div className="visited-list">
                  {savedItineraries.map(item => (
                    <div key={item.id} className="visited-item">
                      <div className="visited-info">
                        <h3>{item.city} · {item.days} days</h3>
                        <p>Saved on: {new Date(item.savedAt).toLocaleDateString()}</p>
                        <pre style={{whiteSpace:'pre-wrap'}}>{item.content}</pre>
                      </div>
                      <div style={{display:'flex', gap:'0.5rem'}}>
                        <button className="btn-small" onClick={()=>{
                          const text = `Itinerary for ${item.city} (${item.days} days)\n\n${item.content}`
                          navigator.clipboard.writeText(text)
                          alert('Itinerary copied to clipboard')
                        }}>Copy</button>
                        <button className="btn-danger btn-small" onClick={()=>{
                          const users = JSON.parse(localStorage.getItem('users') || '[]')
                          const idx = users.findIndex(u => u.id === user.id)
                          if (idx !== -1){
                            const updated = (users[idx].itineraries||[]).filter(x => x.id !== item.id)
                            users[idx].itineraries = updated
                            localStorage.setItem('users', JSON.stringify(users))
                            setSavedItineraries(updated)
                          }
                        }}>Delete</button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
          
          {activeTab === 'complaints' && (
            <div className="tab-content">
              <h2>My Complaints</h2>
              {myComplaints.length === 0 ? (
                <div className="empty-state">
                  <p>No complaints submitted yet.</p>
                  <Link to="/complaint" className="btn-primary">Submit a Complaint</Link>
                </div>
              ) : (
                <div className="complaints-list">
                  {myComplaints.map(c => (
                    <div key={c.id} className={`complaint-item ${c.status} ${c.isNew ? 'new' : ''}`}>
                      <div className="complaint-header">
                        <h4>{c.subject}</h4>
                        <span className="complaint-status">{c.status}</span>
                      </div>
                      <div className="complaint-meta">
                        <span>{new Date(c.date).toLocaleString()}</span>
                        <span>{c.email}</span>
                      </div>
                      <p className="complaint-msg">{c.message}</p>
                      <div className="complaint-actions">
                        <button className="btn-danger btn-small" onClick={()=>{
                          const all = JSON.parse(localStorage.getItem('complaints') || '[]')
                          const updated = all.filter(x => x.id !== c.id)
                          localStorage.setItem('complaints', JSON.stringify(updated))
                          const mine = updated.filter(x => (x.userId && x.userId === user.id) || (x.email && x.email === userData.email))
                          setUserData(current => ({...current}))
                          setActiveTab('complaints')
                        }}>Delete</button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default Dashboard
