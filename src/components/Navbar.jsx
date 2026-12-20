import React, { useContext, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { ArrowUpRight, Globe2, Menu, Search, X } from 'lucide-react'
import { LanguageContext } from '../context/LanguageContext.jsx'
import { localizeCategory } from '../data/news.js'

export default function Navbar() {
  const { language, setLanguage, t } = useContext(LanguageContext)
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [query, setQuery] = useState('')
  const navigate = useNavigate()
  const primary = ['Rwanda', 'World', 'Politics', 'Business', 'Technology', 'Sports', 'Education', 'Entertainment']

  function submitSearch(event) {
    event.preventDefault()
    navigate(`/search?q=${encodeURIComponent(query)}`)
    setSearchOpen(false)
    setMenuOpen(false)
  }

  return (
    <>
      <div className="topline">
        <div className="container topline-inner">
          <span className="topline-date">INDEPENDENT JOURNALISM · KIGALI, RWANDA</span>
          <div className="topline-actions">
            <Link to="/dashboard/journalist" className="topline-link">{t.journalistPortal} <ArrowUpRight size={13} /></Link>
            <Link to="/dashboard/admin" className="topline-link">{t.adminPortal} <ArrowUpRight size={13} /></Link>
            <button className="language-toggle" onClick={() => setLanguage(language === 'en' ? 'rw' : 'en')} aria-label="Change language">
              <Globe2 size={14} /> {language === 'en' ? 'EN' : 'RW'} <span className="language-chevron">⌄</span>
            </button>
          </div>
        </div>
      </div>
      <header className="main-header">
        <div className="container header-brand-row">
          <button className="icon-button mobile-menu-button" onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}>
            {menuOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
          <Link to="/" className="brand-lockup" aria-label="Sakara News home">
            <span className="brand-mark">S</span>
            <span className="brand-type"><strong>SAKARA<span>NEWS</span></strong><small>STAY INFORMED. STAY AHEAD.</small></span>
          </Link>
          <div className="header-note">Independent journalism.<br /><b>From Rwanda to the world.</b></div>
          <div className="header-tools">
            <button className="icon-button search-trigger" onClick={() => setSearchOpen(!searchOpen)} aria-label={searchOpen ? 'Close search' : 'Open search'}>
              {searchOpen ? <X size={19} /> : <Search size={19} />}<span>{t.search}</span>
            </button>
            <Link to="/search" className="header-edition">RWANDA <span>·</span> AFRICA <span>·</span> WORLD</Link>
          </div>
        </div>
        <nav className={`category-nav ${menuOpen ? 'is-open' : ''}`} aria-label="Main navigation">
          <div className="container nav-inner">
            <NavLink end to="/" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} onClick={() => setMenuOpen(false)}>{t.home}</NavLink>
            {primary.map((category) => (
              <NavLink key={category} to={`/category/${category.toLowerCase()}`} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} onClick={() => setMenuOpen(false)}>
                {localizeCategory(category, language)}
              </NavLink>
            ))}
            <button className="nav-search-mobile" onClick={() => { setSearchOpen(true); setMenuOpen(false) }}><Search size={16} /> {t.search}</button>
          </div>
        </nav>
        {searchOpen && (
          <form className="quick-search container" onSubmit={submitSearch}>
            <Search size={19} />
            <input autoFocus value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t.searchPlaceholder} aria-label={t.search} />
            <button className="button button-dark" type="submit">{t.search}</button>
          </form>
        )}
      </header>
    </>
  )
}
