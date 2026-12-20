import React, { useContext, useEffect, useState } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight, Play, TrendingUp } from 'lucide-react'
import { Link } from 'react-router-dom'
import ArticleCard from '../components/ArticleCard.jsx'
import BreakingTicker from '../components/BreakingTicker.jsx'
import { ApiStatus } from '../components/DataNotice.jsx'
import useRemoteData from '../api/useRemoteData.js'
import { previewMode } from '../api/client.js'
import { articles, categories, localizeCategory, localizeCategoryDescription } from '../data/news.js'
import { LanguageContext } from '../context/LanguageContext.jsx'

const featuredPreview = articles.filter((article) => article.featured).slice(0, 5)
const latestPreview = articles.slice(1, 7)
const trendingPreview = [...articles].sort((a, b) => b.views - a.views).slice(0, 5)
const breakingPreview = articles.filter((article) => article.breaking || article.featured).slice(0, 5)
const videoStories = [
  { title: 'The people bringing Kigali’s neighbourhoods to life', category: 'RWANDA', duration: '04:28', date: 'DEC 03, 2026', image: 'https://images.unsplash.com/photo-1519608487953-e999c86e7455?auto=format&fit=crop&w=900&q=80', embedUrl: '' },
  { title: 'Inside Africa’s fast-changing clean energy story', category: 'ENVIRONMENT', duration: '06:12', date: 'NOV 29, 2026', image: 'https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?auto=format&fit=crop&w=900&q=80', embedUrl: '' },
  { title: 'A new generation of East African entrepreneurs', category: 'BUSINESS', duration: '03:51', date: 'NOV 26, 2026', image: 'https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=900&q=80', embedUrl: '' },
]

function HeroCarousel({ stories, loading, error }) {
  const { language, t } = useContext(LanguageContext)
  const [active, setActive] = useState(0)
  const [paused, setPaused] = useState(false)
  useEffect(() => {
    if (paused || stories.length < 2) return undefined
    const timer = window.setInterval(() => setActive((current) => (current + 1) % stories.length), 6000)
    return () => window.clearInterval(timer)
  }, [paused, stories.length])
  useEffect(() => setActive(0), [stories.length])
  if (!stories.length) return <div className="hero-empty"><ApiStatus loading={loading} error={error} />{!loading && !error && <><span className="eyebrow eyebrow-light">SAKARA NEWS</span><h2>No featured stories yet.</h2><p>Our editors’ selections will appear here as soon as stories are published.</p></>}</div>
  const story = stories[active]
  const move = (offset) => setActive((current) => (current + offset + stories.length) % stories.length)
  return (
    <section className="hero-carousel" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} aria-roledescription="carousel" aria-label="Featured news">
      <img key={story.id} className="hero-image" src={story.image} alt="" />
      <div className="hero-vignette" />
      <div className="hero-content">
        <div className="hero-meta"><span className="hero-category">{localizeCategory(story.category, language)}</span><span className="hero-edition">THE SAKARA EDITION · {story.date.toUpperCase()}</span></div>
        <h1>{story.title[language] || story.title.en}</h1>
        <p>{story.summary[language] || story.summary.en}</p>
        <div className="hero-byline"><span>By <b>{story.author}</b></span><i />{story.date}<i />{story.time}</div>
        <Link className="button button-white" to={`/news/${story.slug}`}>{t.readMore}<ArrowUpRight size={16} /></Link>
      </div>
      <div className="hero-controls">
        <div className="hero-dots" role="tablist" aria-label="Choose featured story">
          {stories.map((item, index) => <button key={item.id || item.slug} className={`hero-dot ${index === active ? 'is-active' : ''}`} onClick={() => setActive(index)} aria-label={`Show featured story ${index + 1}`} aria-selected={index === active} role="tab" />)}
        </div>
        <div className="hero-counter"><span>0{active + 1}</span> / 0{stories.length}</div>
        <div className="hero-arrows"><button onClick={() => move(-1)} aria-label="Previous featured story"><ArrowLeft size={17} /></button><button onClick={() => move(1)} aria-label="Next featured story"><ArrowRight size={17} /></button></div>
      </div>
    </section>
  )
}

function AdSlot({ className = '', placement = 'homepage-banner' }) {
  const { t } = useContext(LanguageContext)
  const { data: ads } = useRemoteData('/news/advertisements', { placement }, [])
  if (ads.length) return <aside className={`ad-slot ad-slot-live ${className}`} aria-label={t.ad}>{ads.map((ad) => <div key={ad._id || ad.id}>{ad.image?.url && <img src={ad.image.url} alt={ad.name} />}{ad.targetUrl ? <a href={ad.targetUrl} target="_blank" rel="noreferrer">{ad.name}<ArrowUpRight size={14} /></a> : <b>{ad.name}</b>}<span>{t.ad}</span></div>)}</aside>
  return <aside className={`ad-slot ${className}`} aria-label={t.ad}><span>{t.ad}</span><b>{t.adNote}</b><small>SAKARA NEWS · PARTNER WITH US</small></aside>
}

function SectionHeading({ eyebrow, title, action = '/search', label }) {
  return <div className="section-heading"><div><span className="eyebrow">{eyebrow}</span><h2>{title}</h2></div><Link className="text-link" to={action}>{label}<ArrowUpRight size={15} /></Link></div>
}

export default function HomePage() {
  const { language, t } = useContext(LanguageContext)
  const featuredStories = useRemoteData('/news/featured', { language }, featuredPreview)
  const latestStories = useRemoteData('/news/latest', { language, limit: 6 }, latestPreview)
  const allStories = useRemoteData('/news/latest', { language, limit: 50 }, articles)
  const trendingStories = useRemoteData('/news/trending', { language }, trendingPreview)
  const breakingStories = useRemoteData('/news/breaking', { language }, breakingPreview)
  const latest = latestStories.data
  const allArticles = allStories.data
  const trending = trendingStories.data
  const videos = previewMode ? videoStories : allArticles.filter((article) => article.videoUrl).map((article) => ({
    title: article.title[language] || article.title.en,
    category: article.category,
    duration: article.videoDuration || 'VIDEO',
    date: article.date,
    image: article.image,
    videoUrl: article.videoUrl,
    embedUrl: getYouTubeEmbedUrl(article.videoUrl),
  }))
  const topicGroups = categories
  return (
    <>
      <div className="container"><BreakingTicker articles={breakingStories.data} /></div>
      <div className="container home-main">
        <div className="hero-section-label"><span className="eyebrow">{t.editorsPick}</span><span className="hero-section-rule" /></div>
        <HeroCarousel stories={featuredStories.data} loading={featuredStories.loading} error={featuredStories.error} />
        <AdSlot className="banner-ad" placement="homepage-banner" />

        <section className="latest-section">
          <SectionHeading eyebrow={t.latestLabel} title={t.latestBrief} label={t.viewAll} />
          <ApiStatus loading={latestStories.loading} error={latestStories.error} />
          <div className="latest-layout">
            <div className="latest-grid">{latest.slice(0, 4).map((article) => <ArticleCard article={article} key={article.id || article.slug} />)}{!latest.length && !latestStories.loading && !latestStories.error && <p className="empty-copy">{t.noLatestStories}</p>}</div>
            <aside className="trending-panel">
              <div className="trending-panel-heading"><span className="eyebrow">{t.trending}</span><TrendingUp size={18} /></div>
              <ol className="trending-list">
                {trending.map((article, index) => <li key={article.id}><span className="trend-number">0{index + 1}</span><div><span className="category-kicker">{localizeCategory(article.category, language)}</span><Link to={`/news/${article.slug}`}>{article.title[language] || article.title.en}</Link><small>{article.views.toLocaleString()} reads</small></div></li>)}
              </ol>
              <ApiStatus loading={trendingStories.loading} error={trendingStories.error} />
              <AdSlot className="sidebar-ad" placement="sidebar" />
            </aside>
          </div>
        </section>

        <section className="popular-band">
          <div className="popular-band-heading"><span className="eyebrow eyebrow-light">{t.mostRead}</span><span className="popular-line" /><span className="popular-period">THIS WEEK</span></div>
          <div className="popular-stories">{trending.slice(0, 3).map((article, index) => <Link className="popular-story" to={`/news/${article.slug}`} key={article.id}><span className="popular-rank">0{index + 1}</span><span><b>{localizeCategory(article.category, language)}</b><strong>{article.title[language] || article.title.en}</strong><small>{article.views.toLocaleString()} reads</small></span><ArrowUpRight size={16} /></Link>)}</div>
        </section>

        <section className="topics-section">
          <SectionHeading eyebrow={t.categories} title={t.stories} label={t.viewAll} />
          {topicGroups.map((category) => {
            const topicStories = allArticles.filter((article) => article.category === category).slice(0, 3)
            if (!topicStories.length && previewMode) return null
            return <div className="topic-row" key={category}>
              <div className="topic-intro"><span className="eyebrow">{localizeCategory(category, language).toUpperCase()}</span><p>{localizeCategoryDescription(category, language)}</p><Link className="text-link" to={`/category/${category.toLowerCase()}`}>{t.viewAll}<ArrowUpRight size={15} /></Link></div>
              <div className="topic-cards">{topicStories.map((article) => <ArticleCard article={article} key={article.id || article.slug} compact />)}{!topicStories.length && <span className="empty-copy">{t.noLatestStories}</span>}</div>
            </div>
          })}
          <div className="category-directory">{categories.map((category) => <Link key={category} to={`/category/${category.toLowerCase()}`}><span>{category}</span><ArrowUpRight size={15} /></Link>)}</div>
        </section>

        <section className="video-section">
          <SectionHeading eyebrow="SAKARA STUDIO" title={t.videosSub} label={t.viewAll} />
          <div className="video-grid">{videos.map((video) => <article className="video-card" key={video.title}>
            {video.embedUrl
              ? <div className="video-player"><iframe src={video.embedUrl} title={video.title} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen /></div>
              : <a className="video-thumb" style={{ backgroundImage: `url("${video.image}")` }} aria-label={`Watch ${video.title}`} href={video.videoUrl || `https://www.youtube.com/results?search_query=${encodeURIComponent(video.title)}`} target="_blank" rel="noreferrer">
                <span className="play-button"><Play size={18} fill="currentColor" /></span><span className="video-duration">{video.duration}</span>
              </a>}
            <span className="eyebrow">{localizeCategory(video.category.charAt(0) + video.category.slice(1).toLowerCase(), language).toUpperCase()} <i>·</i> {video.date}</span><h3>{video.title}</h3>
          </article>)}{!videos.length && <p className="empty-copy">{t.noVideos}</p>}</div>
        </section>
        <AdSlot className="footer-ad" placement="footer" />
      </div>
    </>
  )
}

function getYouTubeEmbedUrl(value) {
  try {
    const url = new URL(value)
    let id = ''
    if (url.hostname === 'youtu.be') id = url.pathname.slice(1)
    if (['www.youtube.com', 'youtube.com', 'm.youtube.com'].includes(url.hostname)) {
      if (url.pathname === '/watch') id = url.searchParams.get('v') || ''
      else if (url.pathname.startsWith('/embed/')) id = url.pathname.split('/')[2] || ''
    }
    return /^[\w-]{11}$/.test(id) ? `https://www.youtube-nocookie.com/embed/${id}` : ''
  } catch {
    return ''
  }
}
