import React, { useContext } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import ArticleCard from '../components/ArticleCard.jsx'
import { articles, categories, localizeCategory, localizeCategoryDescription } from '../data/news.js'
import { LanguageContext } from '../context/LanguageContext.jsx'
import useRemoteData from '../api/useRemoteData.js'
import { ApiStatus } from '../components/DataNotice.jsx'

export default function CategoryPage() {
  const { category: categoryParam } = useParams()
  const { language, t } = useContext(LanguageContext)
  const category = categories.find((item) => item.toLowerCase() === categoryParam.toLowerCase())
  const sampleStories = articles.filter((item) => item.category.toLowerCase() === categoryParam.toLowerCase())
  const storiesResource = useRemoteData(`/news/category/${categoryParam}`, { language, limit: 50 }, sampleStories, Boolean(category))
  const stories = storiesResource.data
  if (!category) return <div className="container not-found"><span className="eyebrow">SECTION NOT FOUND</span><h1>We couldn’t find that section.</h1><Link className="button button-dark" to="/">{t.back}</Link></div>
  return <div className="container category-page">
    <div className="category-masthead">    <div className="breadcrumbs"><Link to="/">SAKARA NEWS</Link><span>/</span><span>{localizeCategory(category, language)}</span></div><span className="eyebrow">SAKARA NEWS · {localizeCategory(category, language).toUpperCase()}</span><h1>{localizeCategory(category, language)}<span>.</span></h1><p>{localizeCategoryDescription(category, language)}</p></div>
    <div className="category-divider"><span>{stories.length} {stories.length === 1 ? 'STORY' : 'STORIES'}</span><span>IN {localizeCategory(category, language).toUpperCase()}</span></div>
    <ApiStatus loading={storiesResource.loading} error={storiesResource.error} />
    {stories.length ? <div className="category-story-grid">{stories.map((article, index) => <div className={index === 0 ? 'category-featured' : ''} key={article.id}><ArticleCard article={article} /></div>)}</div> : <div className="empty-search"><h2>{t.noPublishedStories}</h2><Link to="/search" className="text-link">Explore all stories <ArrowUpRight size={15} /></Link></div>}
    <div className="category-back"><Link to="/"><ArrowUpRight size={14} /> {t.home}</Link></div>
  </div>
}
