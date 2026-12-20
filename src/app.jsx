import React, { useContext, useEffect, useMemo, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import Navbar from './components/Navbar.jsx'
import Footer from './components/Footer.jsx'
import HomePage from './pages/HomePage.jsx'
import ArticlePage from './pages/ArticlePage.jsx'
import SearchPage from './pages/SearchPage.jsx'
import CategoryPage from './pages/CategoryPage.jsx'
import DashboardPage from './pages/DashboardPage.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'
import LegalPage from './pages/LegalPage.jsx'
import { articles, categories, interfaceText, localizeCategory } from './data/news.js'
import { LanguageContext } from './context/LanguageContext.jsx'
import { previewMode } from './api/client.js'
import './styles/global.css'

function PageFrame() {
  const [language, setLanguage] = useState(() => localStorage.getItem('sakara-language') || 'en')
  const { pathname } = useLocation()
  const t = useMemo(() => interfaceText[language] || interfaceText.en, [language])

  useEffect(() => {
    localStorage.setItem('sakara-language', language)
    document.documentElement.lang = language
  }, [language])

  useEffect(() => {
    const article = articles.find((item) => pathname === `/news/${item.slug}`)
    const categoryPath = pathname.match(/^\/category\/([^/]+)$/)
    const category = categoryPath && categories.find((item) => item.toLowerCase() === categoryPath[1].toLowerCase())
    const title = article
      ? `${article.title[language] || article.title.en} | SAKARA NEWS`
      : category ? `${localizeCategory(category, language)} News | SAKARA NEWS`
        : pathname === '/search' ? `Search | SAKARA NEWS`
          : pathname.startsWith('/dashboard/') ? `${pathname.split('/')[2] === 'admin' ? t.admin : t.journalist} | SAKARA NEWS`
            : pathname === '/privacy' ? 'Privacy | SAKARA NEWS'
              : pathname === '/terms' ? 'Terms | SAKARA NEWS' : 'SAKARA NEWS — Stay Informed. Stay Ahead.'
    const description = article
      ? article.summary[language] || article.summary.en
      : 'Independent reporting from Rwanda, Africa and the world. Stay informed. Stay ahead.'
    document.title = title
    const setMeta = (selector, attribute, value) => {
      let element = document.head.querySelector(selector)
      if (!element) {
        element = document.createElement('meta')
        element.setAttribute(attribute, selector.includes('property=') ? selector.match(/property="([^"]+)"/)[1] : selector.match(/name="([^"]+)"/)[1])
        document.head.appendChild(element)
      }
      element.content = value
    }
    setMeta('meta[name="description"]', 'name', description)
    setMeta('meta[property="og:title"]', 'property', title)
    setMeta('meta[property="og:description"]', 'property', description)
    setMeta('meta[property="og:type"]', 'property', article ? 'article' : 'website')
    setMeta('meta[property="og:image"]', 'property', article?.image || '')
    setMeta('meta[name="twitter:card"]', 'name', 'summary_large_image')
    setMeta('meta[name="twitter:title"]', 'name', title)
    setMeta('meta[name="twitter:description"]', 'name', description)
    let canonical = document.head.querySelector('link[rel="canonical"]')
    if (!canonical) {
      canonical = document.createElement('link')
      canonical.rel = 'canonical'
      document.head.appendChild(canonical)
    }
    canonical.href = `${window.location.origin}${pathname}`
    document.getElementById('article-jsonld')?.remove()
    if (article) {
      const schema = document.createElement('script')
      schema.id = 'article-jsonld'
      schema.type = 'application/ld+json'
      schema.textContent = JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'NewsArticle',
        headline: article.title[language] || article.title.en,
        description: article.summary[language] || article.summary.en,
        image: [article.image],
        datePublished: new Date(`${article.date} ${article.time}`).toISOString(),
        dateModified: new Date(article.updated || article.date).toISOString(),
        author: { '@type': 'Person', name: article.author },
        publisher: { '@type': 'Organization', name: 'SAKARA NEWS' },
        mainEntityOfPage: `${window.location.origin}${pathname}`,
      })
      document.head.appendChild(schema)
    }
  }, [language, pathname, t.admin])

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      <div className="site-shell">
        <Navbar />
        {previewMode && <div className="preview-notice">{t.previewNotice}</div>}
        <main className="page-transition">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/news/:slug" element={<ArticlePage />} />
            <Route path="/search" element={<SearchPage />} />
            <Route path="/category/:category" element={<CategoryPage />} />
            <Route path="/dashboard/:role" element={<DashboardPage />} />
            <Route path="/privacy" element={<LegalPage documentType="privacy" />} />
            <Route path="/terms" element={<LegalPage documentType="terms" />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </LanguageContext.Provider>
  )
}

function App() {
  return <BrowserRouter><PageFrame /></BrowserRouter>
}

createRoot(document.getElementById('app')).render(<React.StrictMode><App /></React.StrictMode>)
