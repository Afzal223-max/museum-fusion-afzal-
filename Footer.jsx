import './Footer.css'

function Footer(){
  return (
    <footer className="app-footer">
      <div className="footer-inner">
        <div className="credit">
          <div className="credit-text">
            <div className="made-by">made by Afzal coder</div>
          </div>
        </div>
        <div className="footer-right">© {new Date().getFullYear()} MUSEUM FUSION (MADE BY AFZAL)</div>
      </div>
    </footer>
  )
}

export default Footer
