import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import './PageTransition.css'

function PageTransition({ children }){
  const location = useLocation()
  const [transitionKey, setTransitionKey] = useState(location.pathname)
  useEffect(() => {
    // update key to trigger CSS animation on route change
    setTransitionKey(location.pathname)
  }, [location])

  return (
    <div key={transitionKey} className="page-transition">
      {children}
    </div>
  )
}

export default PageTransition
