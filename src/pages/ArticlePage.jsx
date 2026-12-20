import React, { useContext, useEffect, useState } from 'react'
import { ArrowLeft, ArrowUpRight, Link2, MessageCircle } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import ArticleCard from '../components/ArticleCard.jsx'
import { articles, localizeCategory } from '../data/news.js'
import { LanguageContext } from '../context/LanguageContext.jsx'
import useRemoteData from '../api/useRemoteData.js'
import { api, getApiError, previewMode } from '../api/client.js'
import { ApiStatus } from '../components/DataNotice.jsx'
import AdPlacement from '../components/AdPlacement.jsx'

export default function ArticlePage() {
  const { slug } = useParams()
  const { language, t } = useContext(LanguageContext)
  const sample = articles.find((item) => item.slug === slug) || null
  const articleResource = useRemoteData(`/news/${slug}`, { language }, sample)
  const article = articleResource.data
  const [comment, setComment] = useState('')
  const [commentName, setCommentName] = useState('')
  const [commentEmail, setCommentEmail] = useState('')
  const [comments, setComments] = useState([])
  const [commentMessage, setCommentMessage] = useState('')
  const relatedPreview = articles.filter((item) => item.category === sample?.category && item.id !== sample?.id).slice(0, 3)
  const relatedResource = useRemoteData(`/news/${slug}/related`, { language }, relatedPreview)
  const commentsResource = useRemoteData(`/news/${slug}/comments`, {}, [])
  const trendingPreview = articles.slice(0, 4)
  const trendingResource = useRemoteData('/news/trending', { language }, trendingPreview)

  useEffect(() => {
    if (previewMode || !slug) return
    api.post(`/news/${slug}/view`).catch((error) => console.error('Unable to record article view:', getApiError(error)))
  }, [slug])

  if (!article) {
    if (articleResource.loading || articleResource.error) return <div className="container article-page"><ApiStatus loading={articleResource.loading} error={articleResource.error} /></div>
    return <div className="container not-found"><span className="eyebrow">404 · STORY NOT FOUND</span><h1>This story is not available.</h1><Link className="button button-dark" to="/">{t.back}</Link></div>
  }

  const title = article.title[language] || article.title.en
  const summary = article.summary[language] || article.summary.en
  const related = relatedResource.data
  const storyBody = article.body

  async function share() {
    try {
      if (navigator.share) await navigator.share({ title, url: window.location.href })
      else {
        await navigator.clipboard.writeText(window.location.href)
        setCommentMessage(t.shareCopied)
      }
    } catch (error) {
      if (error.name !== 'AbortError') setCommentMessage(t.shareError)
    }
  }

  function submitComment(event) {
    event.preventDefault()
    const text = comment.trim()
    if (!text || (!previewMode && (!commentName.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(commentEmail)))) {
      setCommentMessage(t.commentRequired)
      return
    }
    if (previewMode) {
      setComments((current) => [...current, text])
      setCommentMessage(t.commentAdded)
    } else {
      api.post(`/news/${slug}/comments`, { name: commentName, email: commentEmail, body: text })
        .then((response) => setCommentMessage(response.data.message || t.commentModerated))
        .catch((error) => setCommentMessage(getApiError(error)))
    }
    setComment('')
  }

  return (
    <div className="container article-page">
      <div className="breadcrumbs"><Link to="/">SAKARA NEWS</Link><span>/</span><Link to={`/category/${article.category.toLowerCase()}`}>{localizeCategory(article.category, language)}</Link><span>/</span><span>{article.date}</span></div>
      <div className="article-layout">
        <article className="article-main">
          <div className="article-category-line"><Link to={`/category/${article.category.toLowerCase()}`} className="article-category">{localizeCategory(article.category, language)}</Link><span className="eyebrow">· &nbsp;{article.readTime} {t.readLabel}</span></div>
          <h1 className="article-title">{title}</h1>
          <p className="article-deck">{summary}</p>
          <div className="article-author-row"><div className="author-avatar">{article.author.split(' ').map((part) => part[0]).slice(0, 2).join('')}</div><div className="author-info"><b>{article.author}</b><span>{article.date} · {article.time} <span className="article-updated">· {t.updated} {article.updated || article.date}</span></span></div><div className="article-share"><span>{t.share}</span><button aria-label="Share on Facebook" onClick={share}>f</button><button aria-label="Share on X" onClick={share}>X</button><button aria-label="Copy article link" onClick={share}><Link2 size={15} /></button></div></div>
          <figure className="article-figure"><img src={article.image} alt={title} /><figcaption>{article.category} · SAKARA NEWS</figcaption></figure>
          {language === 'rw' && <div className="translation-note">Inyandiko y’inkuru iraboneka mu Cyongereza gusa. / Full story text is available in English.</div>}
          <div className="article-body">
            {storyBody.map((paragraph, index) => <React.Fragment key={paragraph}>
              {index === 2 && <AdPlacement placement="in-article" className="in-article-ad" />}
              <p>{paragraph}</p>
            </React.Fragment>)}
          </div>
          {article.images?.map((image) => <figure className="article-figure article-inline-image" key={image.publicId || image.url}><img src={image.url} alt={image.alt || title} /><figcaption>{image.alt || article.category} · SAKARA NEWS</figcaption></figure>)}
          {article.videoUrl && <ArticleVideo url={article.videoUrl} title={title} />}
          <div className="article-tags"><span className="eyebrow">{t.filedUnder}</span><Link to={`/category/${article.category.toLowerCase()}`}>{localizeCategory(article.category, language)}</Link><Link to="/category/rwanda">{localizeCategory('Rwanda', language)}</Link></div>
          <section className="comments-section">
            <div className="comments-heading"><div><span className="eyebrow">{t.community}</span><h2>{t.comments}</h2></div><MessageCircle size={20} /></div>
            <p>{t.commentsNote}</p>
            {!previewMode && <div className="comment-identity"><input value={commentName} onChange={(event) => setCommentName(event.target.value)} placeholder={t.commentName} aria-label={t.commentName} /><input type="email" value={commentEmail} onChange={(event) => setCommentEmail(event.target.value)} placeholder={t.commentEmail} aria-label={t.commentEmail} /></div>}
            <form className="comment-form" onSubmit={submitComment}><textarea value={comment} onChange={(event) => setComment(event.target.value)} placeholder={t.writeComment} aria-label={t.writeComment} /><button className="button button-dark" type="submit">{t.postComment} <ArrowUpRight size={15} /></button></form>
            <span className="form-message" aria-live="polite">{commentMessage}</span>
            <ApiStatus loading={commentsResource.loading} error={commentsResource.error} />
            {commentsResource.data.map((item) => <div className="local-comment" key={item._id || item.id}><b>{item.name}</b><p>{item.body}</p></div>)}
            {comments.map((text, index) => <div className="local-comment" key={`${index}-${text}`}><b>Reader</b><p>{text}</p></div>)}
          </section>
        </article>
        <aside className="article-sidebar">
          <div className="sidebar-sticky">
            <div className="sidebar-label"><span className="eyebrow">{t.trending}</span><span /></div>
            {trendingResource.data.slice(0, 4).map((story, index) => <Link className="sidebar-story" to={`/news/${story.slug}`} key={story.id || story.slug}><span className="sidebar-rank">0{index + 1}</span><span><small>{localizeCategory(story.category, language)} · {story.date}</small><b>{story.title[language] || story.title.en}</b></span></Link>)}
            <AdPlacement placement="sidebar" className="article-sidebar-ad" />
            <div className="sidebar-promo"><span className="eyebrow">SAKARA BRIEFING</span><b>Independent perspectives, delivered weekly.</b><Link to="/#newsletter">Join the briefing <ArrowUpRight size={14} /></Link></div>
          </div>
        </aside>
      </div>
      {related.length > 0 && <section className="related-section"><div className="section-heading"><div><span className="eyebrow">{t.related}</span><h2>More from {localizeCategory(article.category, language)}</h2></div><Link to={`/category/${article.category.toLowerCase()}`} className="text-link">{t.viewAll}<ArrowUpRight size={15} /></Link></div><div className="related-grid">{related.map((item) => <ArticleCard article={item} key={item.id || item.slug} />)}</div></section>}
      <Link to="/" className="back-link"><ArrowLeft size={15} />{t.back}</Link>
    </div>
  )
}

function ArticleVideo({ url, title }) {
  const embedUrl = getYouTubeEmbedUrl(url)
  return embedUrl
    ? <div className="article-video"><iframe src={embedUrl} title={title} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen /></div>
    : <a className="article-video-link" href={url} target="_blank" rel="noreferrer">Watch this story video <ArrowUpRight size={15} /></a>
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
