import React, { useEffect, useState } from 'react'
import { ArrowUpRight, Check, Plus, Trash2, Users } from 'lucide-react'
import { Link } from 'react-router-dom'
import useRemoteData from '../api/useRemoteData.js'
import { api, getApiError, previewMode } from '../api/client.js'
import { categories } from '../data/news.js'
import { ApiStatus } from './DataNotice.jsx'

export default function DashboardManagement({ section, t, setNotice }) {
  const [refresh, setRefresh] = useState(0)
  const usersResource = useRemoteData('/auth/users', { refresh }, [], section === 'users')
  const adsResource = useRemoteData('/admin/advertisements', { refresh }, [], section === 'ads')
  const commentsResource = useRemoteData('/admin/comments', { status: 'pending', refresh }, [], section === 'comments')
  const categoriesResource = useRemoteData('/news/categories', {}, categories.map((name) => ({ name, slug: name.toLowerCase() })), section === 'categories')
  const feedbackResource = useRemoteData('/editor/articles', { status: 'rejected', refresh }, [], section === 'feedback')
  const [journalist, setJournalist] = useState({ name: '', email: '', password: '' })
  const [ad, setAd] = useState({ name: '', placement: 'homepage-banner', targetUrl: '' })
  const [password, setPassword] = useState({ currentPassword: '', newPassword: '' })
  const [working, setWorking] = useState(false)

  useEffect(() => {
    setNotice('')
  }, [section, setNotice])

  async function createJournalist(event) {
    event.preventDefault()
    setWorking(true)
    try {
      await api.post('/auth/users/journalists', journalist)
      setJournalist({ name: '', email: '', password: '' })
      setNotice('Journalist account created.')
      setRefresh((value) => value + 1)
    } catch (error) {
      setNotice(getApiError(error))
    } finally {
      setWorking(false)
    }
  }

  async function toggleUser(user) {
    try {
      await api.patch(`/auth/users/${user._id}/active`, { active: !user.active })
      setNotice(`${user.name} account ${user.active ? 'deactivated' : 'activated'}.`)
      setRefresh((value) => value + 1)
    } catch (error) {
      setNotice(getApiError(error))
    }
  }

  async function createAd(event) {
    event.preventDefault()
    setWorking(true)
    try {
      await api.post('/admin/advertisements', { ...ad, active: false })
      setAd({ name: '', placement: 'homepage-banner', targetUrl: '' })
      setNotice('Advertisement placement created.')
      setRefresh((value) => value + 1)
    } catch (error) {
      setNotice(getApiError(error))
    } finally {
      setWorking(false)
    }
  }

  async function toggleAd(item) {
    try {
      await api.patch(`/admin/advertisements/${item._id}`, { active: !item.active })
      setNotice(`Advertisement ${item.active ? 'deactivated' : 'activated'}.`)
      setRefresh((value) => value + 1)
    } catch (error) {
      setNotice(getApiError(error))
    }
  }

  async function deleteAd(id) {
    if (!window.confirm('Delete this advertisement placement?')) return
    try {
      await api.delete(`/admin/advertisements/${id}`)
      setNotice('Advertisement deleted.')
      setRefresh((value) => value + 1)
    } catch (error) {
      setNotice(getApiError(error))
    }
  }

  async function moderateComment(id, status) {
    try {
      await api.patch(`/admin/comments/${id}`, { status })
      setNotice(`Comment ${status}.`)
      setRefresh((value) => value + 1)
    } catch (error) {
      setNotice(getApiError(error))
    }
  }

  async function changePassword(event) {
    event.preventDefault()
    setWorking(true)
    try {
      await api.patch('/auth/password', password)
      setPassword({ currentPassword: '', newPassword: '' })
      setNotice('Password updated.')
    } catch (error) {
      setNotice(getApiError(error))
    } finally {
      setWorking(false)
    }
  }

  if (previewMode) return <section className="dashboard-panel empty-dashboard"><Users size={26} /><h2>{previewHeading(section)}</h2><p>Management actions are available after connecting the API and signing in.</p></section>

  if (section === 'users') return <div className="management-stack">
    <form className="dashboard-panel management-form" onSubmit={createJournalist}><div className="dashboard-panel-heading"><div><span className="eyebrow">ADMINISTRATION</span><h2>Create journalist account</h2></div></div><div className="management-form-fields"><input required placeholder="Full name" value={journalist.name} onChange={(event) => setJournalist({ ...journalist, name: event.target.value })} /><input required type="email" placeholder="Email address" value={journalist.email} onChange={(event) => setJournalist({ ...journalist, email: event.target.value })} /><input required type="password" minLength="12" placeholder="Temporary password (12+ characters)" value={journalist.password} onChange={(event) => setJournalist({ ...journalist, password: event.target.value })} /><button className="button button-dark" disabled={working}><Plus size={14} />Create account</button></div><ApiStatus loading={usersResource.loading} error={usersResource.error} /></form>
    <div className="dashboard-panel"><div className="dashboard-panel-heading"><h2>Users & journalists</h2></div><div className="management-list">{usersResource.data.map((user) => <div key={user._id}><span><b>{user.name}</b><small>{user.email} · {user.role}</small></span><span className={`status-pill ${user.active ? '' : 'status-rejected'}`}>{user.active ? 'Active' : 'Inactive'}</span><button className="button button-outline button-small" disabled={user.role === 'admin' && !user.active} onClick={() => toggleUser(user)}>{user.active ? 'Deactivate' : 'Activate'}</button></div>)}{!usersResource.data.length && !usersResource.loading && <p className="empty-copy">No accounts found.</p>}</div></div>
  </div>

  if (section === 'ads') return <div className="management-stack">
    <form className="dashboard-panel management-form" onSubmit={createAd}><div className="dashboard-panel-heading"><div><span className="eyebrow">PLACEMENTS</span><h2>Create an advertisement placement</h2></div></div><div className="management-form-fields"><input required placeholder="Internal placement name" value={ad.name} onChange={(event) => setAd({ ...ad, name: event.target.value })} /><select value={ad.placement} onChange={(event) => setAd({ ...ad, placement: event.target.value })}><option value="homepage-banner">Homepage banner</option><option value="sidebar">Sidebar</option><option value="in-article">In article</option><option value="footer">Footer</option></select><input type="url" placeholder="HTTPS destination URL (optional)" value={ad.targetUrl} onChange={(event) => setAd({ ...ad, targetUrl: event.target.value })} /><button className="button button-dark" disabled={working}><Plus size={14} />Create placement</button></div><ApiStatus loading={adsResource.loading} error={adsResource.error} /></form>
    <div className="dashboard-panel"><div className="dashboard-panel-heading"><h2>Advertisement inventory</h2></div><div className="management-list">{adsResource.data.map((item) => <div key={item._id}><span><b>{item.name}</b><small>{item.placement} · {item.targetUrl || 'No destination'}</small></span><span className={`status-pill ${item.active ? '' : 'status-draft'}`}>{item.active ? 'Active' : 'Inactive'}</span><button className="button button-outline button-small" onClick={() => toggleAd(item)}>{item.active ? 'Deactivate' : 'Activate'}</button><button className="icon-button" aria-label="Delete advertisement" onClick={() => deleteAd(item._id)}><Trash2 size={15} /></button></div>)}{!adsResource.data.length && !adsResource.loading && <p className="empty-copy">No advertisement placements configured.</p>}</div></div>
  </div>

  if (section === 'comments') return <div className="dashboard-panel"><div className="dashboard-panel-heading"><div><span className="eyebrow">MODERATION QUEUE</span><h2>Pending comments</h2></div></div><ApiStatus loading={commentsResource.loading} error={commentsResource.error} /><div className="management-list">{commentsResource.data.map((comment) => <article className="moderation-item" key={comment._id}><div><b>{comment.name}</b><small>{comment.article?.title?.en || comment.article?.slug || 'Article'} · {new Date(comment.createdAt).toLocaleDateString()}</small></div><p>{comment.body}</p><div className="moderation-actions"><button className="button button-outline button-small" onClick={() => moderateComment(comment._id, 'approved')}><Check size={13} />Approve</button><button className="button button-outline button-small" onClick={() => moderateComment(comment._id, 'rejected')}>Reject</button></div></article>)}{!commentsResource.data.length && !commentsResource.loading && <p className="empty-copy">No comments are waiting for review.</p>}</div></div>

  if (section === 'categories') return <div className="dashboard-panel"><div className="dashboard-panel-heading"><div><span className="eyebrow">PUBLIC SECTIONS</span><h2>News categories</h2></div></div><ApiStatus loading={categoriesResource.loading} error={categoriesResource.error} /><div className="management-category-grid">{categoriesResource.data.map((category) => <Link key={category.slug} to={`/category/${category.slug}`}><span>{category.name}</span><ArrowUpRight size={14} /></Link>)}</div></div>

  if (section === 'feedback') return <div className="dashboard-panel"><div className="dashboard-panel-heading"><div><span className="eyebrow">EDITORIAL</span><h2>Stories returned for revision</h2></div></div><ApiStatus loading={feedbackResource.loading} error={feedbackResource.error} /><div className="management-list">{feedbackResource.data.map((article) => <article className="moderation-item" key={article.id}><b>{article.title.en || article.title.rw}</b><small>{article.category} · {article.updated}</small><p>{article.feedback || 'The editorial team requested revisions.'}</p></article>)}{!feedbackResource.data.length && !feedbackResource.loading && <p className="empty-copy">No editorial feedback at this time.</p>}</div></div>

  if (section === 'settings') return <form className="dashboard-panel management-form" onSubmit={changePassword}><div className="dashboard-panel-heading"><div><span className="eyebrow">ACCOUNT SECURITY</span><h2>Change password</h2></div></div><div className="management-form-fields"><input required type="password" autoComplete="current-password" placeholder="Current password" value={password.currentPassword} onChange={(event) => setPassword({ ...password, currentPassword: event.target.value })} /><input required type="password" minLength="12" autoComplete="new-password" placeholder="New password (12+ characters)" value={password.newPassword} onChange={(event) => setPassword({ ...password, newPassword: event.target.value })} /><button className="button button-dark" disabled={working}>Update password</button></div></form>

  return null
}

function previewHeading(section) {
  return ({ users: 'Journalist accounts', ads: 'Advertisement placements', comments: 'Comment moderation', categories: 'News categories', feedback: 'Editorial feedback', settings: 'Account settings' })[section] || 'Newsroom management'
}
