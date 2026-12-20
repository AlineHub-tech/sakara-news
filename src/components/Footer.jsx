import React, { useContext, useState } from 'react'
import { ArrowRight, Mail } from 'lucide-react'
import { Link } from 'react-router-dom'
import { LanguageContext } from '../context/LanguageContext.jsx'
import { categories, localizeCategory } from '../data/news.js'
import { api, getApiError, previewMode } from '../api/client.js'

export default function Footer() {
  const { language, t } = useContext(LanguageContext)
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [unsubscribeToken, setUnsubscribeToken] = useState(() => sessionStorage.getItem('sakara-unsubscribe-token') || '')

  async function subscribe(event) {
    event.preventDefault()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setMessage(t.newsletterError)
      return
    }
    if (previewMode) {
      setMessage(t.newsletterSuccess)
      return
    }
    try {
      const response = await api.post('/newsletter/subscribe', { email })
      const token = response.data.unsubscribeToken
      if (token) {
        sessionStorage.setItem('sakara-unsubscribe-token', token)
        setUnsubscribeToken(token)
      }
      setMessage(t.newsletterSuccess)
    } catch (error) {
      setMessage(getApiError(error))
    }
  }

  async function unsubscribe() {
    try {
      await api.post('/newsletter/unsubscribe', { token: unsubscribeToken })
      sessionStorage.removeItem('sakara-unsubscribe-token')
      setUnsubscribeToken('')
      setEmail('')
      setMessage(t.unsubscribed)
    } catch (error) {
      setMessage(getApiError(error))
    }
  }

  return (
    <footer className="site-footer">
      <div className="container footer-newsletter" id="newsletter">
        <div>
          <span className="eyebrow eyebrow-light">THE SAKARA BRIEFING</span>
          <h2>{t.newsletterTitle}</h2>
          <p>{t.newsletterCopy}</p>
        </div>
        <form className="footer-signup" onSubmit={subscribe} noValidate>
          <div className="signup-row">
            <Mail size={17} />
            <input type="email" placeholder={t.email} value={email} onChange={(event) => { setEmail(event.target.value); setMessage('') }} aria-label={t.email} />
            <button aria-label={t.subscribe} type="submit"><ArrowRight size={18} /></button>
          </div>
          <span className={`form-message ${message === t.newsletterError || message.includes('could not') || message.includes('try again') ? 'is-error' : ''}`} aria-live="polite">{message}</span>
          {unsubscribeToken && !previewMode && <button className="unsubscribe-link" type="button" onClick={unsubscribe}>{t.unsubscribe}</button>}
        </form>
      </div>
      <div className="footer-rule" />
      <div className="container footer-main">
        <div className="footer-brand-column">
          <Link to="/" className="brand-lockup brand-lockup-light">
            <span className="brand-mark">S</span>
            <span className="brand-type"><strong>SAKARA<span>NEWS</span></strong><small>STAY INFORMED. STAY AHEAD.</small></span>
          </Link>
          <p>{t.footerAbout}</p>
          <div className="social-links">
            <a href="https://x.com/" aria-label="X" target="_blank" rel="noreferrer"><span aria-hidden="true">X</span></a>
            <a href="https://instagram.com/" aria-label="Instagram" target="_blank" rel="noreferrer"><span aria-hidden="true">◎</span></a>
            <a href="https://linkedin.com/" aria-label="LinkedIn" target="_blank" rel="noreferrer"><span aria-hidden="true">in</span></a>
          </div>
        </div>
        <div className="footer-link-column"><h3>EXPLORE</h3><Link to="/">{t.home}</Link><Link to="/search">{t.search}</Link><Link to="/category/rwanda">Rwanda</Link><Link to="/category/world">World</Link></div>
        <div className="footer-link-column"><h3>{t.categories.toUpperCase()}</h3>{categories.slice(2, 6).map((category) => <Link key={category} to={`/category/${category.toLowerCase()}`}>{localizeCategory(category, language)}</Link>)}</div>
        <div className="footer-link-column"><h3>SAKARA</h3><a href="mailto:hello@sakaranews.com">{t.contact}</a><Link to="/dashboard/journalist">{t.journalist}</Link><Link to="/privacy">{t.privacy}</Link><Link to="/terms">{t.terms}</Link></div>
      </div>
      <div className="container footer-bottom"><span>© 2026 SAKARA NEWS. {t.allRights}</span><span>MADE FOR THE CURIOUS.</span></div>
    </footer>
  )
}
