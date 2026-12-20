import React, { useContext } from 'react'
import { ArrowUpRight, Clock3 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { LanguageContext } from '../context/LanguageContext.jsx'
import { localizeCategory } from '../data/news.js'

export default function ArticleCard({ article, compact = false }) {
  const { language, t } = useContext(LanguageContext)
  const title = article.title[language] || article.title.en
  const summary = article.summary[language] || article.summary.en
  return (
    <article className={`article-card ${compact ? 'article-card-compact' : ''}`}>
      <Link to={`/news/${article.slug}`} className="card-image-wrap">
        <img src={article.image} alt="" className="card-image" loading="lazy" />
        <span className="image-arrow"><ArrowUpRight size={17} /></span>
      </Link>
      <div className="card-copy">
        <div className="card-meta-top"><Link to={`/category/${article.category.toLowerCase()}`} className="category-kicker">{localizeCategory(article.category, language)}</Link><span>{article.date}</span></div>
        <h3><Link to={`/news/${article.slug}`}>{title}</Link></h3>
        {!compact && <p>{summary}</p>}
        <div className="card-byline"><span>{t.by} {article.author}</span><span className="read-time"><Clock3 size={13} /> {article.readTime.replace('min read', t.minuteRead)}</span></div>
      </div>
    </article>
  )
}
