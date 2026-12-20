import React, { useContext, useEffect, useState } from 'react'
import { Activity, ArrowDownRight, ArrowUpRight, BarChart3, Bell, BookOpen, Check, ChevronDown, FilePlus2, FileText, LayoutDashboard, LogOut, Menu, MessageSquare, Settings, ShieldCheck, Users, X } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { articles as sampleArticles } from '../data/news.js'
import { LanguageContext } from '../context/LanguageContext.jsx'
import { api, getApiError, previewMode } from '../api/client.js'
import useRemoteData from '../api/useRemoteData.js'
import { ApiStatus } from '../components/DataNotice.jsx'
import DashboardManagement from '../components/DashboardManagement.jsx'

export default function DashboardPage() {
  const { role } = useParams()
  const isAdmin = role === 'admin'
  const { t } = useContext(LanguageContext)
  const [section, setSection] = useState('overview')
  const [mobileSidebar, setMobileSidebar] = useState(false)
  const [notice, setNotice] = useState('')
  const previewEntries = sampleArticles.slice(0, 5).map((article, index) => ({ ...article, status: index === 1 ? 'Pending review' : 'Published' }))
  const [entries, setEntries] = useState(previewMode ? previewEntries : [])
  const [draft, setDraft] = useState({ title: { en: '', rw: '' }, category: 'Rwanda', summary: { en: '', rw: '' }, content: { en: '', rw: '' }, featuredImage: null })
  const [user, setUser] = useState(null)
  const [authLoading, setAuthLoading] = useState(!previewMode)
  const analyticsResource = useRemoteData(isAdmin ? '/admin/analytics' : '/editor/analytics', {}, {}, true)
  const articlesResource = useRemoteData(isAdmin ? '/admin/articles' : '/editor/articles', { limit: 50 }, previewEntries, true)
  const nav = isAdmin
    ? [
      { id: 'overview', label: t.overview, icon: LayoutDashboard },
      { id: 'articles', label: 'News management', icon: FileText },
      { id: 'submissions', label: t.submissions, icon: Check },
      { id: 'categories', label: t.categoriesNav, icon: BookOpen },
      { id: 'users', label: t.users, icon: Users },
      { id: 'ads', label: t.advertisements, icon: ArrowUpRight },
      { id: 'analytics', label: t.analytics, icon: BarChart3 },
      { id: 'comments', label: t.commentsNav, icon: MessageSquare },
      { id: 'settings', label: t.settings, icon: Settings },
    ]
    : [
      { id: 'overview', label: t.overview, icon: LayoutDashboard },
      { id: 'create', label: t.createArticle, icon: FilePlus2 },
      { id: 'articles', label: t.articles, icon: FileText },
      { id: 'drafts', label: t.drafts, icon: BookOpen },
      { id: 'submissions', label: t.submissions, icon: Activity },
      { id: 'approved', label: t.approvedNav, icon: Check },
      { id: 'rejected', label: t.rejectedNav, icon: X },
      { id: 'feedback', label: t.feedbackNav, icon: MessageSquare },
      { id: 'settings', label: t.settings, icon: Settings },
    ]
  const roleName = isAdmin ? t.admin : t.journalist

  useEffect(() => {
    if (previewMode) return undefined
    let active = true
    api.get('/auth/me')
      .then((response) => active && setUser(response.data.user))
      .catch(() => active && setUser(null))
      .finally(() => active && setAuthLoading(false))
    return () => { active = false }
  }, [])

  useEffect(() => {
    if (!previewMode && Array.isArray(articlesResource.data)) setEntries(articlesResource.data)
  }, [articlesResource.data])

  async function saveArticle(event, status) {
    event.preventDefault()
    const hasHeadline = draft.title.en.trim() || draft.title.rw.trim()
    const hasSummary = draft.summary.en.trim() || draft.summary.rw.trim()
    const hasContent = draft.content.en.trim() || draft.content.rw.trim()
    if (!hasHeadline || (status !== 'Draft' && (!hasSummary || !hasContent))) {
      setNotice('Add a headline and, before submission, both a summary and full story text.')
      return
    }
    if (previewMode) {
      setEntries((current) => [{ ...draft, id: Date.now(), slug: '#', author: 'You', date: new Date().toLocaleDateString(), status }, ...current])
      setNotice(t.submittedMessage)
    } else {
      try {
        const response = await api.post('/editor/articles', draft)
        let article = response.data.data
        if (status !== 'Draft') {
          const submitted = await api.post(`/editor/articles/${article.id}/submit`)
          article = submitted.data.data
        }
        setEntries((current) => [article, ...current])
        setNotice(t.submittedMessage)
      } catch (error) {
        setNotice(getApiError(error))
        return
      }
    }
    setDraft({ title: { en: '', rw: '' }, category: 'Rwanda', summary: { en: '', rw: '' }, content: { en: '', rw: '' }, featuredImage: null })
  }

  async function setStatus(id, status) {
    if (previewMode) {
      setEntries((current) => current.map((item) => item.id === id ? { ...item, status } : item))
      setNotice(`Story marked ${status.toLowerCase()} in this preview.`)
      return
    }
    let feedback = ''
    if (status === 'Rejected') {
      feedback = window.prompt('Add editorial feedback for the journalist:') || ''
      if (!feedback.trim()) return
    }
    const action = { Approved: 'approve', Rejected: 'reject', Published: 'publish' }[status]
    try {
      const response = await api.post(`/admin/articles/${id}/${action}`, status === 'Rejected' ? { feedback } : {})
      setEntries((current) => current.map((item) => item.id === id ? response.data.data : item))
      setNotice(`Story marked ${status.toLowerCase()}.`)
    } catch (error) {
      setNotice(getApiError(error))
    }
  }

  const sampleStats = isAdmin
    ? [{ label: 'Total articles', value: '248', change: '+12 this month' }, { label: 'Published', value: '196', change: 'Across 10 categories' }, { label: 'Draft articles', value: '44', change: 'In editorial workspace' }, { label: 'Pending review', value: '08', change: 'Needs your attention' }, { label: 'Total article views', value: '1.2M', change: '+8.4% this week' }, { label: 'Newsletter subscribers', value: '8.6K', change: 'Preview figure' }]
    : [{ label: 'My articles', value: '24', change: '+3 this month' }, { label: 'Published', value: '18', change: 'Across 4 categories' }, { label: 'Draft articles', value: '04', change: 'In your workspace' }, { label: 'Pending review', value: '02', change: 'Awaiting editor' }, { label: 'Total article views', value: '38.4K', change: '+12.6% this week' }, { label: 'Editorial feedback', value: '03', change: 'Review notes' }]
  const stats = previewMode ? sampleStats : getDashboardStats(analyticsResource.data, isAdmin, t)

  if (!previewMode && authLoading) return <div className="container not-found"><ApiStatus loading /></div>
  if (!previewMode && !user) return <LoginGate roleName={roleName} onLogin={setUser} />
  if (!previewMode && user.role !== role) return <div className="container not-found"><span className="eyebrow">ACCESS DENIED</span><h1>This workspace is not available to your account.</h1><p>Sign in with an account that has the required newsroom role.</p><button className="button button-outline" onClick={async () => { await api.post('/auth/logout'); setUser(null) }}>{t.signOut}</button></div>

  return <div className="dashboard-wrap">
    <aside className={`dashboard-sidebar ${mobileSidebar ? 'sidebar-open' : ''}`}>
      <Link to="/" className="dashboard-brand"><span className="brand-mark">S</span><strong>SAKARA<span>NEWS</span></strong></Link>
      <div className="dashboard-role"><span className="role-avatar">{isAdmin ? <ShieldCheck size={18} /> : user?.name?.slice(0, 2).toUpperCase() || 'AM'}</span><span><b>{roleName}</b><small>{isAdmin ? 'Platform management' : 'Editorial workspace'}</small></span><ChevronDown size={15} /></div>
      <span className="dashboard-nav-label">WORKSPACE</span>
      <nav className="dashboard-nav">{nav.map(({ id, label, icon: Icon }) => <button key={id} className={section === id ? 'selected' : ''} onClick={() => { setSection(id); setMobileSidebar(false) }}><Icon size={17} />{label}</button>)}</nav>
      <div className="dashboard-sidebar-bottom"><Link to="/"><ArrowDownRight size={15} /> Visit publication</Link>{previewMode ? <Link to="/"><LogOut size={15} /> {t.signOut}</Link> : <button onClick={async () => { await api.post('/auth/logout'); setUser(null) }}><LogOut size={15} /> {t.signOut}</button>}</div>
    </aside>
    <div className="dashboard-content">
      <header className="dashboard-topbar"><button className="dashboard-mobile-toggle" onClick={() => setMobileSidebar(!mobileSidebar)} aria-label="Toggle dashboard menu"><Menu size={20} /></button><div className="dashboard-crumb">Workspace <span>/</span> {nav.find((item) => item.id === section)?.label}</div><div className="dashboard-top-actions"><span className="dashboard-preview-pill"><i />{previewMode ? t.dashboardPreview : 'LIVE WORKSPACE'}</span><button aria-label="Review submissions" onClick={() => setSection('submissions')}><Bell size={18} /></button><div className="top-user-avatar">{user?.name?.slice(0, 2).toUpperCase() || 'AM'}</div></div></header>
      <main className="dashboard-main">
        <div className="dashboard-page-heading"><div><span className="eyebrow">{roleName} WORKSPACE</span><h1>{section === 'overview' ? `Good morning, ${user?.name?.split(' ')[0] || (previewMode ? (isAdmin ? 'Editor' : 'Aline') : 'there')}.` : section === 'create' ? t.createTitle : nav.find((item) => item.id === section)?.label}</h1><p>{section === 'overview' ? 'Here’s what’s happening with your newsroom today.' : 'Manage your newsroom activity and editorial work.'}</p></div>{!isAdmin && <button className="button button-dark" onClick={() => setSection('create')}><FilePlus2 size={16} />{t.createArticle}</button>}</div>
        {notice && <div className="dashboard-notice"><Check size={16} />{notice}<button onClick={() => setNotice('')} aria-label="Dismiss message"><X size={14} /></button></div>}
        {section === 'create' && !isAdmin ? <form className="editor-form" onSubmit={(event) => saveArticle(event, 'Pending review')}>
          <div className="editor-form-intro"><span className="eyebrow">NEW STORY · ENGLISH</span><h2>{t.createCopy}</h2></div>
          <label>{t.headline} · EN<input value={draft.title.en} onChange={(event) => setDraft({ ...draft, title: { ...draft.title, en: event.target.value } })} placeholder="Write a clear, compelling headline" /></label>
          <label>{t.headline} · RW<input value={draft.title.rw} onChange={(event) => setDraft({ ...draft, title: { ...draft.title, rw: event.target.value } })} placeholder="Andika umutwe w’inkuru mu Kinyarwanda" /></label>
          <label>{t.category}<select value={draft.category} onChange={(event) => setDraft({ ...draft, category: event.target.value })}>{['Rwanda', 'World', 'Politics', 'Business', 'Technology', 'Sports', 'Education', 'Entertainment', 'Health', 'Environment'].map((item) => <option key={item}>{item}</option>)}</select></label>
          <label>{t.summary} · EN<textarea value={draft.summary.en} onChange={(event) => setDraft({ ...draft, summary: { ...draft.summary, en: event.target.value } })} placeholder="Summarize the key facts for readers…" rows="3" /></label>
          <label>{t.summary} · RW<textarea value={draft.summary.rw} onChange={(event) => setDraft({ ...draft, summary: { ...draft.summary, rw: event.target.value } })} placeholder="Incamake y’inkuru mu Kinyarwanda…" rows="3" /></label>
          <label>FULL STORY · EN<textarea value={draft.content.en} onChange={(event) => setDraft({ ...draft, content: { ...draft.content, en: event.target.value } })} placeholder="Write the complete article. Separate paragraphs with a blank line." rows="8" /></label>
          <label>INKURU YOSE · RW<textarea value={draft.content.rw} onChange={(event) => setDraft({ ...draft, content: { ...draft.content, rw: event.target.value } })} placeholder="Andika inkuru yose mu Kinyarwanda…" rows="8" /></label>
          <label>FEATURED IMAGE<input type="file" accept="image/jpeg,image/png,image/webp,image/avif" onChange={async (event) => {
            const file = event.target.files?.[0]
            if (!file) return
            if (previewMode) {
              setDraft({ ...draft, featuredImage: { url: URL.createObjectURL(file), publicId: 'preview-image', alt: file.name } })
              return
            }
            const form = new FormData()
            form.append('image', file)
            try {
              const response = await api.post('/media/images', form)
              setDraft((current) => ({ ...current, featuredImage: { ...response.data.data, alt: file.name } }))
              setNotice('Image uploaded.')
            } catch (error) {
              setNotice(getApiError(error))
            }
          }} /></label>
          {draft.featuredImage?.url && <img className="editor-image-preview" src={draft.featuredImage.url} alt="Featured image preview" />}
          <div className="editor-form-actions"><button type="button" className="button button-outline" onClick={(event) => saveArticle(event, 'Draft')}>{t.saveDraft}</button><button type="submit" className="button button-dark">{t.submitReview}<ArrowUpRight size={15} /></button></div>
        </form> : <DashboardSection section={section} isAdmin={isAdmin} stats={stats} entries={entries} setStatus={setStatus} setSection={setSection} setNotice={setNotice} analytics={analyticsResource.data} t={t} />}
        {section !== 'create' && <ApiStatus loading={analyticsResource.loading || articlesResource.loading} error={analyticsResource.error || articlesResource.error} />}
        <div className="dashboard-footer-note">{previewMode ? 'PREVIEW MODE · Sample workspace data shown for design review.' : 'CONNECTED · Live newsroom data.'}</div>
      </main>
    </div>
  </div>
}

function DashboardSection({ section, isAdmin, stats, entries, setStatus, setSection, setNotice, analytics, t }) {
  const tableEntries = section === 'drafts' ? entries.filter((item) => isStatus(item, 'draft'))
    : section === 'submissions' ? entries.filter((item) => isStatus(item, 'submitted'))
      : section === 'approved' ? entries.filter((item) => isStatus(item, 'approved'))
        : section === 'rejected' ? entries.filter((item) => isStatus(item, 'rejected')) : entries
  if (section === 'overview') return <>
    <div className="dashboard-stat-grid">{stats.map((stat, index) => <article className="dashboard-stat" key={stat.label}><div className="stat-top"><span>{stat.label}</span><span className="stat-icon">{[<FileText size={17} />, <Check size={17} />, <Activity size={17} />, <BarChart3 size={17} />][index]}</span></div><b>{stat.value}</b><small><ArrowUpRight size={13} />{stat.change}</small></article>)}</div>
    <div className="dashboard-overview-grid"><section className="dashboard-panel dashboard-activity"><div className="dashboard-panel-heading"><div><span className="eyebrow">EDITORIAL</span><h2>{t.recentArticles}</h2></div><button className="text-link" onClick={() => setSection('articles')}>View all <ArrowUpRight size={14} /></button></div><ArticleTable entries={entries.slice(0, 4)} isAdmin={isAdmin} setStatus={setStatus} /></section>
      <aside className="dashboard-panel activity-panel"><div className="dashboard-panel-heading"><div><span className="eyebrow">NEWSROOM</span><h2>Activity</h2></div><Activity size={17} /></div><div className="activity-feed">{isAdmin ? (analytics?.editorialActivity || []).slice(0, 4).map((item) => <div key={`${item.title?.en || item.title?.rw}-${item.updatedAt}`}><i className="activity-dot blue" /><p><b>{item.title?.en || item.title?.rw || 'Editorial update'}</b><span>{item.journalist} · {item.status}</span></p></div>) : entries.slice(0, 4).map((item) => <div key={item.id || item.slug}><i className="activity-dot green" /><p><b>{item.title?.en || item.title?.rw || item.title}</b><span>{item.category} · {item.status}</span></p></div>)}{!isAdmin && <button onClick={() => setSection('submissions')}>View submissions <ArrowUpRight size={13} /></button>}</div></aside>
    </div>
  </>
  if (['articles', 'drafts', 'submissions', 'approved', 'rejected'].includes(section)) return <section className="dashboard-panel full-table-panel"><div className="dashboard-panel-heading"><div><span className="eyebrow">EDITORIAL</span><h2>{section === 'drafts' ? t.drafts : section === 'submissions' ? t.submissions : section === 'approved' ? t.approvedNav : section === 'rejected' ? t.rejectedNav : t.articles}</h2></div>{!isAdmin && <button className="button button-dark button-small" onClick={() => setSection('create')}><FilePlus2 size={14} />{t.createArticle}</button>}</div><ArticleTable entries={tableEntries} isAdmin={isAdmin} setStatus={setStatus} /></section>
  if (['users', 'ads', 'comments', 'categories', 'feedback', 'settings'].includes(section)) return <DashboardManagement section={section} t={t} setNotice={setNotice} />
  if (section === 'analytics') return <AnalyticsPanel data={analytics} entries={entries} />
  return <section className="dashboard-panel empty-dashboard"><BookOpen size={26} /><h2>Keep your newsroom moving</h2><p>Create a story or review the latest editorial activity.</p></section>
}

function ArticleTable({ entries, isAdmin, setStatus }) {
  return <div className="dashboard-table-wrap"><table className="dashboard-table"><thead><tr><th>STORY</th><th>CATEGORY</th><th>STATUS</th><th>DATE</th><th></th></tr></thead><tbody>{entries.length ? entries.map((entry) => <tr key={entry.id || entry.slug}><td><b>{entry.title?.en || entry.title?.rw || entry.title}</b><small>By {entry.author || 'You'}</small></td><td>{entry.category}</td><td><span className={`status-pill status-${statusKey(entry.status)}`}><i />{statusLabel(entry.status)}</span></td><td>{entry.date || entry.updated}</td><td>{isAdmin && isStatus(entry, 'submitted') ? <div className="table-actions"><button title="Approve" aria-label="Approve story" onClick={() => setStatus(entry.id, 'Approved')}><Check size={15} /></button><button title="Reject" aria-label="Reject story" onClick={() => setStatus(entry.id, 'Rejected')}><X size={15} /></button></div> : isAdmin && isStatus(entry, 'approved') ? <button className="table-actions" title="Publish" aria-label="Publish story" onClick={() => setStatus(entry.id, 'Published')}><Check size={15} /></button> : <span aria-hidden="true" className="table-more">···</span>}</td></tr>) : <tr><td className="table-empty" colSpan="5">No articles in this view.</td></tr>}</tbody></table></div>
}

function isStatus(entry, status) {
  const value = String(entry.status || '').toLowerCase()
  return value === status || (status === 'submitted' && value === 'pending review')
}

function statusKey(status) {
  return String(status || 'published').toLowerCase().replace(/\s/g, '-')
}

function statusLabel(status) {
  return ({ submitted: 'Pending review', draft: 'Draft', approved: 'Approved', published: 'Published', rejected: 'Rejected' })[String(status || '').toLowerCase()] || status || 'Published'
}

function AnalyticsPanel({ data, entries }) {
  const stories = data?.topStories?.length ? data.topStories : previewMode ? [...entries].sort((a, b) => (b.views || 0) - (a.views || 0)).slice(0, 5) : []
  const categoryData = data?.popularCategories?.length ? data.popularCategories : previewMode ? Object.entries(entries.reduce((result, item) => ({ ...result, [item.category]: (result[item.category] || 0) + 1 }), {})).map(([category, articles]) => ({ _id: category, articles, views: 0 })) : []
  const maxViews = Math.max(1, ...stories.map((item) => item.views || 0))
  const maxCategory = Math.max(1, ...categoryData.map((item) => item.articles || 0))
  return <div className="analytics-grid">
    <section className="dashboard-panel analytics-panel"><div className="dashboard-panel-heading"><div><span className="eyebrow">AUDIENCE</span><h2>Most-read stories</h2></div><BarChart3 size={17} /></div>{stories.length ? <div className="analytics-bars">{stories.map((story) => <div key={story.id || story.slug}><span title={story.title?.en || story.title?.rw}>{story.title?.en || story.title?.rw || story.title}</span><i><b style={{ width: `${Math.max(3, ((story.views || 0) / maxViews) * 100)}%` }} /></i><small>{Number(story.views || 0).toLocaleString()}</small></div>)}</div> : <p className="empty-copy">No readership data is available yet.</p>}</section>
    <section className="dashboard-panel analytics-panel"><div className="dashboard-panel-heading"><div><span className="eyebrow">COVERAGE</span><h2>Popular categories</h2></div><BookOpen size={17} /></div>{categoryData.length ? <div className="analytics-bars">{categoryData.map((category) => <div key={category._id}><span>{category._id}</span><i><b style={{ width: `${Math.max(3, ((category.articles || 0) / maxCategory) * 100)}%` }} /></i><small>{category.articles || 0}</small></div>)}</div> : <p className="empty-copy">No category data is available yet.</p>}</section>
  </div>
}

function getDashboardStats(data, isAdmin, t) {
  const articleCounts = data?.articles || {}
  const number = (value) => Number(value || 0).toLocaleString()
  return isAdmin
    ? [
      { label: 'Total articles', value: number(articleCounts.total), change: 'Live database total' },
      { label: 'Published', value: number(articleCounts.published), change: 'Live database total' },
      { label: 'Draft articles', value: number(articleCounts.drafts), change: 'Live database total' },
      { label: 'Pending review', value: number(articleCounts.submitted), change: 'Live database total' },
      { label: 'Total article views', value: number(data?.views), change: 'Counted published views' },
      { label: 'Newsletter subscribers', value: number(data?.subscribers), change: 'Active subscribers' },
    ]
    : [
      { label: t.articles, value: number(articleCounts.total), change: 'Your articles' },
      { label: t.published, value: number(articleCounts.published), change: 'Live database total' },
      { label: t.drafts, value: number(articleCounts.draft), change: 'Live database total' },
      { label: t.pending, value: number(articleCounts.submitted), change: 'Awaiting editor' },
      { label: t.totalViews, value: number(data?.views), change: 'Counted published views' },
      { label: t.feedbackNav, value: number(articleCounts.rejected), change: 'Stories returned for edits' },
    ]
}

function LoginGate({ roleName, onLogin }) {
  const { t } = useContext(LanguageContext)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function submit(event) {
    event.preventDefault()
    setLoading(true)
    setError('')
    try {
      const response = await api.post('/auth/login', { email, password })
      onLogin(response.data.user)
    } catch (requestError) {
      setError(getApiError(requestError))
    } finally {
      setLoading(false)
    }
  }

  return <div className="container dashboard-login-wrap"><form className="dashboard-login" onSubmit={submit}>
    <span className="eyebrow">SAKARA NEWS · SECURE ACCESS</span>
    <h1>{roleName} sign in</h1>
    <p>Use your newsroom account credentials to continue.</p>
    <label>Email address<input type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} /></label>
    <label>Password<input type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} /></label>
    {error && <span className="login-error" role="alert">{error}</span>}
    <button className="button button-dark" disabled={loading}>{loading ? 'Signing in…' : 'Sign in'}</button>
    <Link to="/">← Back to SAKARA NEWS</Link>
  </form></div>
}
