import { useEffect } from 'react'

function ScrollReveal(){
  useEffect(() => {
    const els = document.querySelectorAll('.reveal-on-scroll')
    if (!('IntersectionObserver' in window)){
      els.forEach(el => el.classList.add('in-view'))
      return
    }

    const obs = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view')
          // optional: unobserve to keep performance
          obs.unobserve(entry.target)
        }
      })
    }, { threshold: 0.12 })

    els.forEach(el => obs.observe(el))
    return () => obs.disconnect()
  }, [])

  return null
}

export default ScrollReveal
