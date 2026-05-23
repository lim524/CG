import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useApp } from '../../context/AppContext'
import './TopNav.css'

export function TopNav() {
  const { t } = useApp()
  const navigate = useNavigate()
  const location = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  const showBack = location.pathname !== '/'

  useEffect(() => {
    setMenuOpen(false)
  }, [location.pathname])

  useEffect(() => {
    function onDocClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', onDocClick)
    return () => document.removeEventListener('mousedown', onDocClick)
  }, [])

  return (
    <header className="topnav">
      <div className="topnav-left">
        {showBack && (
          <button
            type="button"
            className="topnav-back"
            onClick={() => navigate(-1)}
            aria-label={t.nav.back}
          >
            ←
          </button>
        )}
        <Link to="/" className="topnav-logo">
          <span className="topnav-logo-icon">◆</span>
          <span className="topnav-logo-text">{t.appName}</span>
        </Link>
      </div>

      <div className="topnav-right" ref={menuRef}>
        <button
          type="button"
          className="topnav-menu-btn"
          onClick={() => setMenuOpen((o) => !o)}
          aria-label={t.nav.menu}
          aria-expanded={menuOpen}
        >
          <span />
          <span />
          <span />
        </button>
        {menuOpen && (
          <nav className="topnav-dropdown" aria-label={t.nav.menu}>
            <Link to="/" onClick={() => setMenuOpen(false)}>
              {t.nav.home}
            </Link>
            <Link to="/settings" onClick={() => setMenuOpen(false)}>
              {t.nav.settings}
            </Link>
            <Link to="/create" onClick={() => setMenuOpen(false)}>
              {t.nav.create}
            </Link>
          </nav>
        )}
      </div>
    </header>
  )
}
