import React from 'react'
import { AlertCircle, LoaderCircle } from 'lucide-react'

export function ApiStatus({ loading, error }) {
  if (loading) return <div className="api-status api-loading"><LoaderCircle size={16} />Loading stories…</div>
  if (error) return <div className="api-status api-error" role="alert"><AlertCircle size={16} />{error}</div>
  return null
}
