import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import './Groups.css'

function Groups({ user }) {
  const [activeTab, setActiveTab] = useState('my-groups')
  const [groups, setGroups] = useState([])
  const [showJoinModal, setShowJoinModal] = useState(false)
  const [selectedGroup, setSelectedGroup] = useState(null)
  const [joinPassword, setJoinPassword] = useState('')
  const [newGroup, setNewGroup] = useState({
    name: '',
    description: '',
    password: ''
  })
  const [error, setError] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    loadGroups()
    // Listen for storage changes to update real-time
    window.addEventListener('storage', loadGroups)
    return () => window.removeEventListener('storage', loadGroups)
  }, [])

  const loadGroups = () => {
    const storedGroups = JSON.parse(localStorage.getItem('groups') || '[]')
    setGroups(storedGroups)
  }

  const handleCreateGroup = (e) => {
    e.preventDefault()
    if (!newGroup.name || !newGroup.password) {
      setError('Name and password are required')
      return
    }

    const group = {
      id: Date.now().toString(),
      name: newGroup.name,
      description: newGroup.description,
      password: newGroup.password,
      createdBy: user.id,
      creatorName: user.name,
      createdAt: new Date().toISOString(),
      members: [
        {
          id: user.id,
          name: user.name,
          joinedAt: new Date().toISOString()
        }
      ],
      messages: []
    }

    const updatedGroups = [...groups, group]
    localStorage.setItem('groups', JSON.stringify(updatedGroups))
    setGroups(updatedGroups)
    setNewGroup({ name: '', description: '', password: '' })
    setActiveTab('my-groups')
    setError('')
  }

  const handleJoinClick = (group) => {
    setSelectedGroup(group)
    setShowJoinModal(true)
    setError('')
    setJoinPassword('')
  }

  const handleJoinSubmit = (e) => {
    e.preventDefault()
    if (joinPassword !== selectedGroup.password) {
      setError('Incorrect password')
      return
    }

    const updatedGroups = groups.map(g => {
      if (g.id === selectedGroup.id) {
        return {
          ...g,
          members: [
            ...g.members,
            {
              id: user.id,
              name: user.name,
              joinedAt: new Date().toISOString()
            }
          ]
        }
      }
      return g
    })

    localStorage.setItem('groups', JSON.stringify(updatedGroups))
    setGroups(updatedGroups)
    setShowJoinModal(false)
    setSelectedGroup(null)
    setActiveTab('my-groups')
  }

  const isMember = (group) => {
    return group.members.some(m => m.id === user.id)
  }

  const myGroups = groups.filter(g => isMember(g))
  const otherGroups = groups.filter(g => !isMember(g))

  return (
    <div className="groups-container pt-20">
      <div className="groups-header">
        <h2>Museum Visit Groups</h2>
        <p>Join a group or create your own to visit museums together!</p>
      </div>

      <div className="groups-tabs">
        <button 
          className={`tab-btn ${activeTab === 'my-groups' ? 'active' : ''}`}
          onClick={() => setActiveTab('my-groups')}
        >
          My Groups
        </button>
        <button 
          className={`tab-btn ${activeTab === 'all-groups' ? 'active' : ''}`}
          onClick={() => setActiveTab('all-groups')}
        >
          Find Groups
        </button>
        <button 
          className={`tab-btn ${activeTab === 'create' ? 'active' : ''}`}
          onClick={() => setActiveTab('create')}
        >
          Create Group
        </button>
      </div>

      {activeTab === 'create' && (
        <div className="create-group-form">
          <h3>Create New Group</h3>
          {error && <div className="error-message" style={{color: 'red', marginBottom: '1rem'}}>{error}</div>}
          <form onSubmit={handleCreateGroup}>
            <div className="form-group">
              <label>Group Name</label>
              <input
                type="text"
                value={newGroup.name}
                onChange={e => setNewGroup({...newGroup, name: e.target.value})}
                placeholder="e.g. History Lovers Weekend"
                required
              />
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea
                value={newGroup.description}
                onChange={e => setNewGroup({...newGroup, description: e.target.value})}
                placeholder="What is this group about? Which museums are you visiting?"
              />
            </div>
            <div className="form-group">
              <label>Group Password</label>
              <input
                type="text"
                value={newGroup.password}
                onChange={e => setNewGroup({...newGroup, password: e.target.value})}
                placeholder="Set a password for members to join"
                required
              />
            </div>
            <button type="submit" className="btn-join">Create Group</button>
          </form>
        </div>
      )}

      {activeTab === 'my-groups' && (
        <div className="groups-grid">
          {myGroups.length === 0 ? (
            <div className="no-groups">
              <p>You haven't joined any groups yet.</p>
              <button className="btn-view" onClick={() => setActiveTab('all-groups')} style={{marginTop: '1rem', width: 'auto'}}>
                Find Groups to Join
              </button>
            </div>
          ) : (
            myGroups.map(group => (
              <div key={group.id} className="group-card">
                <h3>{group.name}</h3>
                <p className="group-desc">{group.description}</p>
                <div className="group-meta">
                  <span>Members: {group.members.length}</span>
                  <span>Created by: {group.creatorName}</span>
                </div>
                <button 
                  className="btn-view"
                  onClick={() => navigate(`/groups/${group.id}`)}
                >
                  Open Chat
                </button>
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === 'all-groups' && (
        <div className="groups-grid">
          {otherGroups.length === 0 ? (
            <div className="no-groups">
              <p>No new groups found to join.</p>
              <button className="btn-view" onClick={() => setActiveTab('create')} style={{marginTop: '1rem', width: 'auto'}}>
                Create the First Group!
              </button>
            </div>
          ) : (
            otherGroups.map(group => (
              <div key={group.id} className="group-card">
                <h3>{group.name}</h3>
                <p className="group-desc">{group.description}</p>
                <div className="group-meta">
                  <span>Members: {group.members.length}</span>
                  <span>Created by: {group.creatorName}</span>
                </div>
                <button 
                  className="btn-join"
                  onClick={() => handleJoinClick(group)}
                >
                  Join Group
                </button>
              </div>
            ))
          )}
        </div>
      )}

      {showJoinModal && (
        <div className="join-modal-overlay">
          <div className="join-modal">
            <h3>Join {selectedGroup?.name}</h3>
            <p>Please enter the group password to join.</p>
            {error && <div className="error-message" style={{color: 'red', marginBottom: '1rem'}}>{error}</div>}
            <form onSubmit={handleJoinSubmit}>
              <div className="form-group">
                <input
                  type="password"
                  value={joinPassword}
                  onChange={e => setJoinPassword(e.target.value)}
                  placeholder="Enter Password"
                  autoFocus
                  required
                />
              </div>
              <div className="modal-actions">
                <button type="button" className="btn-cancel" onClick={() => setShowJoinModal(false)}>Cancel</button>
                <button type="submit" className="btn-join" style={{flex: 1}}>Join</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default Groups
