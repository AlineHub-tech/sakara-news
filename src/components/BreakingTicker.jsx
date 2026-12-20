import React, { useContext } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { LanguageContext } from '../context/LanguageContext.jsx'

export default function BreakingTicker({ articles = [] }) {
  const { language, t } = useContext(LanguageContext)
  const headlines = articles.slice(0, 5)
  if (!headlines.length) return null
  return (
    <div className="breaking-strip">
      <div className="breaking-label"><span className="breaking-pulse" />{t.breaking}</div>
      <div className="ticker-window" aria-label="Breaking news">
        <div className="ticker-track">
          {[...headlines, ...headlines].map((article, index) => (
            <Link to={`/news/${article.slug}`} key={`${article.id}-${index}`} className="ticker-headline">
              <span>{article.title[language] || article.title.en}</span><i />
            </Link>
          ))}
        </div>
      </div>
      <Link to="/search?breaking=true" className="ticker-all" aria-label={t.viewAll}><ArrowRight size={16} /></Link>
    </div>
  )
}
