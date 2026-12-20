import React, { useContext, useDeferredValue, useEffect, useMemo, useState } from 'react'
import { ArrowUpRight, Search, SlidersHorizontal, X } from 'lucide-react'
import { useLocation } from 'react-router-dom'
import ArticleCard from '../components/ArticleCard.jsx'
import { articles, categories, localizeCategory } from '../data/news.js'
import { LanguageContext } from '../context/LanguageContext.jsx'
import useRemoteData from '../api/useRemoteData.js'
import { ApiStatus } from '../components/DataNotice.jsx'

const PER_PAGE = 6

function toLocalDateInputValue(value) {
  const date = new Date(value)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export default function SearchPage() {
  const { language, t } = useContext(LanguageContext)
  const location = useLocation()
  const initialQuery = new URLSearchParams(location.search).get('q') || ''
  const [query, setQuery] = useState(initialQuery)
  const [category, setCategory] = useState('')
  const [author, setAuthor] = useState('')
  const [dateFilter, setDateFilter] = useState('')
  const [languageFilter, setLanguageFilter] = useState('')
  const [sort, setSort] = useState('newest')
  const [page, setPage] = useState(1)
  const [filtersOpen, setFiltersOpen] = useState(false)
  const deferredQuery = useDeferredValue(query)
  const apiParams = {
    q: deferredQuery,
    category: category || undefined,
    author: author || undefined,
    from: dateFilter || undefined,
    to: dateFilter || undefined,
    onlyLanguage: languageFilter || undefined,
    language,
    sort,
    page,
    limit: PER_PAGE,
  }
  const searchResource = useRemoteData('/news/search', apiParams, articles)
  const authorsResource = useRemoteData('/news/authors', { language }, [...new Set(articles.map((item) => item.author))].sort())
  const authors = authorsResource.data
  const localResults = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase()
    const filtered = articles.filter((article) => {
      const localized = article.title[language] || article.title.en
      const localizedSummary = article.summary[language] || article.summary.en
      const matchesQuery = !needle || [localized, localizedSummary, article.title.en, article.summary.en, article.author, article.category].some((value) => value.toLocaleLowerCase().includes(needle))
      const matchesCategory = !category || article.category === category
      const matchesAuthor = !author || article.author === author
      const matchesDate = !dateFilter || toLocalDateInputValue(article.date) === dateFilter
      const matchesLang = !languageFilter || Boolean(article.title[languageFilter])
      return matchesQuery && matchesCategory && matchesAuthor && matchesDate && matchesLang
    })
    return filtered.sort((a, b) => sort === 'popular' ? b.views - a.views : sort === 'oldest' ? new Date(a.date) - new Date(b.date) : new Date(b.date) - new Date(a.date))
  }, [author, category, dateFilter, language, languageFilter, query, sort])
  const results = searchResource.isPreview ? localResults : searchResource.data
  const resultCount = searchResource.isPreview ? localResults.length : searchResource.pagination?.total || 0
  const visible = searchResource.isPreview ? results.slice((page - 1) * PER_PAGE, page * PER_PAGE) : results
  const pages = searchResource.isPreview ? Math.ceil(results.length / PER_PAGE) : searchResource.pagination?.pages || 0
  const clearFilters = () => { setCategory(''); setAuthor(''); setDateFilter(''); setLanguageFilter(''); setSort('newest'); setQuery(''); setPage(1) }
  const update = (setter) => (event) => { setter(event.target.value); setPage(1) }
  useEffect(() => setPage(1), [language])

  return (
    <div className="container search-page">
      <div className="search-intro"><span className="eyebrow">THE SAKARA ARCHIVE</span><h1>Find the story<br /><em>behind the moment.</em></h1><p>Search independent reporting from Rwanda, Africa and around the world.</p></div>
      <form className="search-main-form" onSubmit={(event) => event.preventDefault()}><Search size={22} /><input list="search-suggestions" value={query} onChange={update(setQuery)} placeholder={t.searchPlaceholder} aria-label={t.search} /><datalist id="search-suggestions">{searchResource.data.slice(0, 5).map((article) => <option key={article.id || article.slug} value={article.title[language] || article.title.en} />)}</datalist><button type="button" onClick={() => setFiltersOpen(!filtersOpen)} className={`filter-toggle ${filtersOpen ? 'active' : ''}`}><SlidersHorizontal size={17} />{t.filters}</button><button className="search-submit" type="submit" aria-label={t.search}><ArrowUpRight size={19} /></button></form>
      <div className={`search-filters ${filtersOpen ? 'is-open' : ''}`}>
        <label>{t.category}<select value={category} onChange={update(setCategory)}><option value="">{t.allCategories}</option>{categories.map((item) => <option key={item} value={item}>{localizeCategory(item, language)}</option>)}</select></label>
        <label>{t.author}<select value={author} onChange={update(setAuthor)}><option value="">All authors</option>{authors.map((item) => <option key={item}>{item}</option>)}</select></label>
        <label>{t.date}<input type="date" value={dateFilter} onChange={update(setDateFilter)} /></label>
        <label>{t.language}<select value={languageFilter} onChange={update(setLanguageFilter)}><option value="">All languages</option><option value="en">English</option><option value="rw">Kinyarwanda</option></select></label>
        <label>{t.sort}<select value={sort} onChange={update(setSort)}><option value="newest">{t.newest}</option><option value="oldest">{t.oldest}</option><option value="popular">{t.popular}</option></select></label>
      </div>
      <div className="results-toolbar"><div><span className="eyebrow">{query ? `${t.resultsFor} “${query}”` : 'ALL STORIES'}</span><b>{resultCount} {resultCount === 1 ? 'story' : 'stories'}</b></div><button className="clear-filters" onClick={clearFilters}><X size={14} />{t.clear}</button></div>
      <ApiStatus loading={searchResource.loading} error={searchResource.error} />
      {visible.length ? <div className="search-results-grid">{visible.map((article) => <ArticleCard article={article} key={article.id} />)}</div> : <div className="empty-search"><span className="empty-icon"><Search size={23} /></span><h2>{t.noResults}</h2><p>Try a different keyword, category or author.</p><button className="button button-outline" onClick={clearFilters}>{t.clear}</button></div>}
      {pages > 1 && <div className="pagination"><button disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</button><span>PAGE <b>{page}</b> OF {pages}</span><button disabled={page === pages} onClick={() => setPage(page + 1)}>Next <ArrowUpRight size={14} /></button></div>}
    </div>
  )
}
