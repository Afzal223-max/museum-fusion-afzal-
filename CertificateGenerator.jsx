import { useState, useEffect, useRef } from 'react'
import html2canvas from 'html2canvas'
import jsPDF from 'jspdf'
import { museums } from '../data/museums'
import './CertificateGenerator.css'

function CertificateGenerator({ user }) {
  const [userData, setUserData] = useState(null)
  const [selectedAchievement, setSelectedAchievement] = useState(null)
  const [certificateData, setCertificateData] = useState(null)
  const [theme, setTheme] = useState('standard')
  const certificateRef = useRef(null)

  useEffect(() => {
    const users = JSON.parse(localStorage.getItem('users') || '[]')
    const currentUser = users.find(u => u.id === user.id)
    if (currentUser) {
      setUserData(currentUser)
      generateAchievements(currentUser)
    }
  }, [user.id])

  const generateAchievements = (user) => {
    const achievements = []
    const visitedCount = user.visited?.length || 0
    const quizScores = user.quizScores || []
    const reviewsCount = user.reviews?.length || 0

    // Museum visit achievements
    if (visitedCount >= 1) {
      achievements.push({
        id: 'first-visit',
        title: 'First Museum Visit',
        description: 'Completed your first museum visit',
        type: 'visit',
        icon: '🏛️',
        unlocked: true
      })
    }
    if (visitedCount >= 5) {
      achievements.push({
        id: 'explorer',
        title: 'Museum Explorer',
        description: 'Visited 5 museums',
        type: 'visit',
        icon: '🗺️',
        unlocked: true
      })
    }
    if (visitedCount >= 10) {
      achievements.push({
        id: 'heritage-master',
        title: 'Heritage Master',
        description: 'Visited 10 museums',
        type: 'visit',
        icon: '👑',
        unlocked: true
      })
    }

    // Quiz achievements
    const bestQuiz = quizScores.length > 0 ? Math.max(...quizScores.map(q => q.percentage)) : 0
    if (bestQuiz >= 80) {
      achievements.push({
        id: 'quiz-expert',
        title: 'Heritage Quiz Expert',
        description: 'Scored 80% or above in the heritage quiz',
        type: 'quiz',
        icon: '🧠',
        unlocked: true
      })
    }
    if (quizScores.length >= 3) {
      achievements.push({
        id: 'quiz-enthusiast',
        title: 'Quiz Enthusiast',
        description: 'Completed 3 or more quizzes',
        type: 'quiz',
        icon: '📚',
        unlocked: true
      })
    }

    // Review achievements
    if (reviewsCount >= 5) {
      achievements.push({
        id: 'reviewer',
        title: 'Cultural Reviewer',
        description: 'Written 5 or more museum reviews',
        type: 'review',
        icon: '✍️',
        unlocked: true
      })
    }

    return achievements
  }

  const achievements = userData ? generateAchievements(userData) : []

  const generateCertificate = (achievement) => {
    const date = new Date().toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    })
    
    setCertificateData({
      userName: user.name,
      achievementTitle: achievement.title,
      achievementDescription: achievement.description,
      date: date,
      icon: achievement.icon
    })
    setSelectedAchievement(achievement)
  }

  const downloadCertificate = async () => {
    if (!certificateRef.current) return

    try {
      const canvas = await html2canvas(certificateRef.current, {
        scale: 2,
        backgroundColor: null
      })
      const imgData = canvas.toDataURL('image/png')
      
      const pdf = new jsPDF('landscape', 'mm', 'a4')
      const pdfWidth = pdf.internal.pageSize.getWidth()
      const pdfHeight = pdf.internal.pageSize.getHeight()
      const imgWidth = canvas.width
      const imgHeight = canvas.height
      const ratio = Math.min(pdfWidth / imgWidth, pdfHeight / imgHeight)
      const imgX = (pdfWidth - imgWidth * ratio) / 2
      const imgY = 0
      
      pdf.addImage(imgData, 'PNG', imgX, imgY, imgWidth * ratio, imgHeight * ratio)
      pdf.save(`Certificate_${certificateData.achievementTitle.replace(/\s+/g, '_')}.pdf`)
    } catch (error) {
      console.error('Error generating certificate:', error)
      alert('Error generating certificate. Please try again.')
    }
  }

  const shareCertificate = async () => {
    if (!certificateRef.current) return
    try {
      const canvas = await html2canvas(certificateRef.current, { scale: 2, backgroundColor: null })
      if (navigator.canShare && navigator.canShare({ files: [] })) {
        const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'))
        const file = new File([blob], 'certificate.png', { type: 'image/png' })
        await navigator.share({ files: [file], title: 'Certificate', text: 'My achievement certificate' })
      } else {
        const data = canvas.toDataURL('image/png')
        await navigator.clipboard.writeText(data)
        alert('Certificate image copied. You can paste it into chats or social apps.')
      }
    } catch {
      alert('Sharing failed. Try downloading the PDF instead.')
    }
  }

  const getAIRecommendation = () => {
    if (!userData) return ''
    
    const visitedCount = userData.visited?.length || 0
    const quizScores = userData.quizScores || []
    const avgScore = quizScores.length > 0 
      ? quizScores.reduce((sum, q) => sum + q.percentage, 0) / quizScores.length 
      : 0

    if (visitedCount >= 10 && avgScore >= 80) {
      return 'Outstanding! You are a true cultural ambassador of India!'
    } else if (visitedCount >= 5) {
      return 'Great progress! Keep exploring India\'s rich heritage!'
    } else if (visitedCount >= 1) {
      return 'Your cultural journey has begun! Continue discovering!'
    } else {
      return 'Start your journey by visiting your first museum!'
    }
  }

  return (
    <div className="certificate-page">
      <div className="certificate-container">
        <h1>🎓 Certificate Generator</h1>
        <p className="certificate-subtitle">Generate AI-powered certificates for your achievements</p>

        <div className="ai-recommendation">
          <h3>AI Recommendation</h3>
          <p>{getAIRecommendation()}</p>
        </div>

        <div className="achievements-section">
          <h2>Your Achievements</h2>
          {achievements.length === 0 ? (
            <div className="no-achievements">
              <p>Complete activities to unlock achievements!</p>
              <ul>
                <li>Visit museums to unlock visit achievements</li>
                <li>Take quizzes to unlock quiz achievements</li>
                <li>Write reviews to unlock review achievements</li>
              </ul>
            </div>
          ) : (
            <div className="achievements-grid">
              {achievements.map(achievement => (
                <div 
                  key={achievement.id} 
                  className="achievement-card"
                  onClick={() => generateCertificate(achievement)}
                >
                  <div className="achievement-icon">{achievement.icon}</div>
                  <h3>{achievement.title}</h3>
                  <p>{achievement.description}</p>
                  <button className="generate-btn">Generate Certificate</button>
                </div>
              ))}
            </div>
          )}
        </div>

        {certificateData && (
          <div className="certificate-preview-section">
            <h2>Certificate Preview</h2>
            
            <div className="theme-selector">
              <label>Certificate Style: </label>
              <select value={theme} onChange={(e) => setTheme(e.target.value)}>
                <option value="standard">Standard</option>
                <option value="gold">Royal Gold</option>
                <option value="modern">Modern Minimalist</option>
                <option value="art-deco">Art Deco</option>
              </select>
            </div>

            <div className="certificate-wrapper" ref={certificateRef}>
              <div className={`certificate ${theme}`}>
                <div className="certificate-border">
                  <div className="certificate-header">
                    <div className="certificate-icon">{certificateData.icon}</div>
                    <h1 className="certificate-title">Certificate of Achievement</h1>
                  </div>
                  <div className="certificate-body">
                    <p className="certificate-presented">This is to certify that</p>
                    <h2 className="certificate-name">{certificateData.userName}</h2>
                    <p className="certificate-achievement">has achieved</p>
                    <h3 className="certificate-achievement-title">{certificateData.achievementTitle}</h3>
                    <p className="certificate-description">{certificateData.achievementDescription}</p>
                    <p className="certificate-date">Date: {certificateData.date}</p>
                  </div>
                  <div className="certificate-footer">
                    <div className="certificate-seal">🏛️</div>
                    <p>Digital Museum Guide</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="certificate-actions">
              <button onClick={downloadCertificate} className="download-btn">
                📥 Download Certificate (PDF)
              </button>
              <button onClick={shareCertificate} className="download-btn">
                📤 Share Certificate
              </button>
              <button onClick={() => setCertificateData(null)} className="close-btn">
                Close Preview
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default CertificateGenerator


