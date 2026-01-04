import { useState, useEffect } from 'react'
import { museums } from '../data/museums'
import './LeadershipBoard.css'

function LeadershipBoard({ user }) {
  const [leaderboard, setLeaderboard] = useState([])
  const [sortBy, setSortBy] = useState('visits')
  const [published, setPublished] = useState(null)
  const [searchUser, setSearchUser] = useState('')
  const [userStats, setUserStats] = useState(null)
  const [showComparison, setShowComparison] = useState(false)

  useEffect(() => {
    loadLeaderboard()
    const pub = JSON.parse(localStorage.getItem('publishedLeaderboard') || 'null')
    setPublished(pub)
  }, [sortBy])

  useEffect(() => {
    if (user) {
      loadUserStats(user.id)
    }
  }, [user])

  const loadLeaderboard = () => {
    const users = JSON.parse(localStorage.getItem('users') || '[]')
    
    const leaderboardData = users.map(u => {
      const visitedCount = u.visited?.length || 0
      const quizScores = u.quizScores || []
      const avgQuizScore = quizScores.length > 0
        ? Math.round(quizScores.reduce((sum, q) => sum + q.percentage, 0) / quizScores.length)
        : 0
      const reviewsCount = u.reviews?.length || 0
      const wishlistCount = u.wishlist?.length || 0
      
      // Calculate total points
      const points = (visitedCount * 10) + (avgQuizScore * 2) + (reviewsCount * 5) + (wishlistCount * 2)
      
      return {
        id: u.id,
        name: u.name,
        email: u.email,
        visitedCount,
        avgQuizScore,
        reviewsCount,
        wishlistCount,
        points,
        quizCount: quizScores.length
      }
    })

    // Sort based on selected criteria
    let sorted = [...leaderboardData]
    if (sortBy === 'visits') {
      sorted.sort((a, b) => b.visitedCount - a.visitedCount)
    } else if (sortBy === 'quiz') {
      sorted.sort((a, b) => b.avgQuizScore - a.avgQuizScore)
    } else if (sortBy === 'points') {
      sorted.sort((a, b) => b.points - a.points)
    } else if (sortBy === 'reviews') {
      sorted.sort((a, b) => b.reviewsCount - a.reviewsCount)
    }

    setLeaderboard(sorted)
  }

  const loadUserStats = (userId) => {
    const users = JSON.parse(localStorage.getItem('users') || '[]')
    const foundUser = users.find(u => u.id === userId)
    
    if (foundUser) {
      const visitedCount = foundUser.visited?.length || 0
      const quizScores = foundUser.quizScores || []
      const avgQuizScore = quizScores.length > 0
        ? Math.round(quizScores.reduce((sum, q) => sum + q.percentage, 0) / quizScores.length)
        : 0
      const reviewsCount = foundUser.reviews?.length || 0
      const wishlistCount = foundUser.wishlist?.length || 0
      const points = (visitedCount * 10) + (avgQuizScore * 2) + (reviewsCount * 5) + (wishlistCount * 2)
      
      const rank = leaderboard.findIndex(u => u.id === userId) + 1
      
      setUserStats({
        name: foundUser.name,
        visitedCount,
        avgQuizScore,
        reviewsCount,
        wishlistCount,
        points,
        quizCount: quizScores.length,
        rank: rank || leaderboard.length + 1
      })
    }
  }

  const getRankIcon = (index) => {
    if (index === 0) return '🥇'
    if (index === 1) return '🥈'
    if (index === 2) return '🥉'
    return `#${index + 1}`
  }

  const getRankClass = (index) => {
    if (index === 0) return 'rank-gold'
    if (index === 1) return 'rank-silver'
    if (index === 2) return 'rank-bronze'
    return ''
  }

  const filteredLeaderboard = leaderboard.filter(entry =>
    entry.name.toLowerCase().includes(searchUser.toLowerCase()) ||
    entry.email.toLowerCase().includes(searchUser.toLowerCase())
  )

  const getComparisonMetrics = () => {
    if (!userStats) return null
    
    const stats = []
    const topUser = leaderboard[0]
    
    if (topUser) {
      stats.push({
        label: 'Museums Visited',
        userValue: userStats.visitedCount,
        topValue: topUser.visitedCount,
        difference: topUser.visitedCount - userStats.visitedCount,
        icon: '🏛️'
      })
      stats.push({
        label: 'Quiz Average Score',
        userValue: `${userStats.avgQuizScore}%`,
        topValue: `${topUser.avgQuizScore}%`,
        difference: topUser.avgQuizScore - userStats.avgQuizScore,
        icon: '🧠'
      })
      stats.push({
        label: 'Reviews Written',
        userValue: userStats.reviewsCount,
        topValue: topUser.reviewsCount,
        difference: topUser.reviewsCount - userStats.reviewsCount,
        icon: '✍️'
      })
      stats.push({
        label: 'Total Points',
        userValue: userStats.points,
        topValue: topUser.points,
        difference: topUser.points - userStats.points,
        icon: '⭐'
      })
    }
    
    return stats
  }

  return (
    <div className="leadership-page">
      <div className="leadership-container">
        <h1>🏆 Leadership Board</h1>
        <p className="leadership-subtitle">Top performers in the Digital Museum Guide community</p>

        {published && (
          <div className="published-board">
            <h2>📣 Official Leaderboard (Published)</h2>
            <div className="published-list">
              {published.length === 0 ? <p>No published data</p> : (
                published.map((p, idx) => (
                  <div key={p.id} className={`published-row ${idx<3? 'top':''}`}>
                    <strong>{idx+1}. {p.name}</strong>
                    <span>{p.points} pts</span>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {user && userStats && (
          <div className="user-stats-card">
            <div className="stats-header">
              <h3>{userStats.name}'s Performance</h3>
              <button 
                className="compare-btn"
                onClick={() => setShowComparison(!showComparison)}
              >
                {showComparison ? '📊 Hide Comparison' : '📊 Compare with Top'}
              </button>
            </div>
            
            <div className="user-stats-grid">
              <div className="stat-item">
                <span className="stat-icon">🏆</span>
                <span className="stat-label">Your Rank</span>
                <span className="stat-value">#{userStats.rank}</span>
              </div>
              <div className="stat-item">
                <span className="stat-icon">🏛️</span>
                <span className="stat-label">Museums Visited</span>
                <span className="stat-value">{userStats.visitedCount}</span>
              </div>
              <div className="stat-item">
                <span className="stat-icon">🧠</span>
                <span className="stat-label">Quiz Average</span>
                <span className="stat-value">{userStats.avgQuizScore}%</span>
              </div>
              <div className="stat-item">
                <span className="stat-icon">✍️</span>
                <span className="stat-label">Reviews</span>
                <span className="stat-value">{userStats.reviewsCount}</span>
              </div>
              <div className="stat-item highlight">
                <span className="stat-icon">⭐</span>
                <span className="stat-label">Total Points</span>
                <span className="stat-value">{userStats.points}</span>
              </div>
            </div>

            {showComparison && getComparisonMetrics() && (
              <div className="comparison-chart">
                <h4>Comparison with Top Performer</h4>
                <div className="metrics">
                  {getComparisonMetrics().map((metric, idx) => (
                    <div key={idx} className="metric-row">
                      <span className="metric-label">{metric.icon} {metric.label}</span>
                      <div className="metric-bars">
                        <div className="bar user-bar">
                          <span>{metric.userValue}</span>
                        </div>
                        <div className="bar top-bar">
                          <span>{metric.topValue}</span>
                        </div>
                      </div>
                      {metric.difference > 0 && (
                        <span className="difference">+{metric.difference}</span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        <div className="controls">
          <div className="sort-controls">
            <label>Sort by:</label>
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="sort-select">
              <option value="points">Total Points</option>
              <option value="visits">Museum Visits</option>
              <option value="quiz">Quiz Scores</option>
              <option value="reviews">Reviews Written</option>
            </select>
          </div>

          <div className="search-controls">
            <input
              type="text"
              placeholder="🔍 Search by name or email..."
              value={searchUser}
              onChange={(e) => setSearchUser(e.target.value)}
              className="search-input"
            />
          </div>
        </div>

        <div className="leaderboard-table">
          <div className="table-header">
            <div className="rank-col">Rank</div>
            <div className="name-col">Name</div>
            <div className="stats-col">Visits</div>
            <div className="stats-col">Quiz Avg</div>
            <div className="stats-col">Reviews</div>
            <div className="stats-col">Points</div>
          </div>

          {filteredLeaderboard.length === 0 ? (
            <div className="no-leaders">
              <p>No users found. {leaderboard.length === 0 ? 'Be the first to join!' : 'Try a different search.'}</p>
            </div>
          ) : (
            filteredLeaderboard.map((entry, index) => (
              <div 
                key={entry.id} 
                className={`leaderboard-row ${getRankClass(index)} ${user?.id === entry.id ? 'current-user' : ''}`}
              >
                <div className="rank-col">
                  <span className="rank-icon">{getRankIcon(index)}</span>
                </div>
                <div className="name-col">
                  <div className="user-name">{entry.name}</div>
                  <div className="user-email">{entry.email}</div>
                </div>
                <div className="stats-col">
                  <span className="stat-value">{entry.visitedCount}</span>
                  <span className="stat-label">museums</span>
                </div>
                <div className="stats-col">
                  <span className="stat-value">{entry.avgQuizScore}%</span>
                  <span className="stat-label">average</span>
                </div>
                <div className="stats-col">
                  <span className="stat-value">{entry.reviewsCount}</span>
                  <span className="stat-label">reviews</span>
                </div>
                <div className="stats-col points-col">
                  <span className="points-value">{entry.points}</span>
                  <span className="points-label">points</span>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="points-info">
          <h3>How Points are Calculated</h3>
          <ul>
            <li>🏛️ Museum Visit: <strong>10 points</strong></li>
            <li>🧠 Quiz Score: <strong>2 points per percentage</strong></li>
            <li>✍️ Review Written: <strong>5 points</strong></li>
            <li>⭐ Wishlist Item: <strong>2 points</strong></li>
          </ul>
        </div>
      </div>
    </div>
  )
}

export default LeadershipBoard
