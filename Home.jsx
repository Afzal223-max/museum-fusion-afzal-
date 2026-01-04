import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import NoticesBoard from '../components/NoticesBoard'
import AIChat from '../components/AIChat'
import AnimatedNotice from '../components/AnimatedNotice'
import ScrollReveal from '../components/ScrollReveal'
import { museums } from '../data/museums'
import './Home.css'

function Home() {
  const fid = typeof window !== 'undefined' ? localStorage.getItem('featuredMuseumId') : null
  const featured = fid ? museums.find(m=>m.id===fid) : null
  useEffect(() => {
    // Add simple scroll animation trigger
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view')
        }
      })
    }, { threshold: 0.1 })

    document.querySelectorAll('.reveal-on-scroll').forEach(el => observer.observe(el))
    
    return () => observer.disconnect()
  }, [])

  return (
    <div className="home">
      <div className="hero animate-pop">
        <h1 className="hero-title">Discover India's <span className="gradient-text">Rich Heritage</span></h1>
        <p className="hero-subtitle">
          Explore thousands of museums across India and track your cultural journey
        </p>
        <div className="hero-buttons">
          <Link to="/museums" className="btn btn-primary btn-cta">Explore Museums</Link>
          <Link to="/register" className="btn btn-secondary ripple">Get Started</Link>
        </div>
      </div>

      {featured && (
        <div style={{maxWidth:'1100px', margin:'0 auto 16px', background:'#fff', borderRadius:'12px', padding:'16px', boxShadow:'0 8px 24px rgba(0,0,0,0.08)'}}>
          <div style={{display:'flex', alignItems:'center', justifyContent:'space-between', gap:'16px', flexWrap:'wrap'}}>
            <div style={{display:'flex', alignItems:'center', gap:'12px'}}>
              <div style={{fontSize:'2rem'}}>🌟</div>
              <div>
                <h2 style={{margin:'0'}}>Featured Museum of the Week</h2>
                <p style={{margin:'4px 0', color:'#555'}}>{featured.name} · {featured.city}, {featured.state}</p>
              </div>
            </div>
            <Link to={`/museums/${featured.id}`} className="btn btn-primary">View Details</Link>
          </div>
        </div>
      )}

      <NoticesBoard />
      <AnimatedNotice />
      
      <div className="features">
        <div className="feature-card reveal-on-scroll" style={{transitionDelay: '100ms'}}>
          <div className="feature-icon animate-float">🏛️</div>
          <h3>Museum Directory</h3>
          <p>Browse through 15+ museums with detailed information about exhibits, timings, and ticket prices</p>
        </div>
        <div className="feature-card reveal-on-scroll" style={{transitionDelay: '200ms'}}>
          <div className="feature-icon animate-float" style={{animationDelay: '1s'}}>📊</div>
          <h3>Personal Dashboard</h3>
          <p>Track your visits, maintain a wishlist, and write reviews of your museum experiences</p>
        </div>
        <div className="feature-card reveal-on-scroll" style={{transitionDelay: '300ms'}}>
          <div className="feature-icon animate-float" style={{animationDelay: '2s'}}>🧠</div>
          <h3>Heritage Quiz</h3>
          <p>Test your knowledge about Indian history, dynasties, and art forms</p>
        </div>
        <div className="feature-card reveal-on-scroll" style={{transitionDelay: '400ms'}}>
          <div className="feature-icon animate-float" style={{animationDelay: '0.5s'}}>🎓</div>
          <h3>AI Certificates</h3>
          <p>Generate personalized certificates for your achievements and milestones</p>
        </div>
        <div className="feature-card reveal-on-scroll" style={{transitionDelay: '500ms'}}>
          <div className="feature-icon animate-float" style={{animationDelay: '1.5s'}}>📍</div>
          <h3>Location Finder</h3>
          <p>Discover museums near you with interactive maps and location-based recommendations</p>
        </div>
        <div className="feature-card reveal-on-scroll" style={{transitionDelay: '600ms'}}>
          <div className="feature-icon animate-float" style={{animationDelay: '2.5s'}}>🤖</div>
          <h3>AI Assistant</h3>
          <p>Chat with our intelligent museum guide for instant help and personalized recommendations</p>
        </div>
      </div>

      <AIChat />
    </div>
  )
}

export default Home
