import React from 'react'
import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return <div className="container not-found"><span className="eyebrow">404 · PAGE NOT FOUND</span><h1>This page has left the newsroom.</h1><p>It may have moved, or the address might be mistyped.</p><Link className="button button-dark" to="/"><ArrowLeft size={16} />Back to the front page</Link></div>
}
