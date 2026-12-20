import React, { useContext } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { LanguageContext } from '../context/LanguageContext.jsx'
import useRemoteData from '../api/useRemoteData.js'

export default function AdPlacement({ placement, className = '' }) {
  const { t } = useContext(LanguageContext)
  const { data: ads } = useRemoteData('/news/advertisements', { placement }, [])
  if (!ads.length) return <aside className={`ad-slot ${className}`} aria-label={t.ad}><span>{t.ad}</span><b>{t.adNote}</b><small>SAKARA NEWS · PARTNER WITH US</small></aside>
  return <aside className={`ad-slot ad-slot-live ${className}`} aria-label={t.ad}>
    {ads.map((ad) => <div key={ad._id || ad.id}>
      {ad.image?.url && <img src={ad.image.url} alt={ad.name} />}
      {ad.targetUrl ? <a href={ad.targetUrl} target="_blank" rel="noreferrer">{ad.name}<ArrowUpRight size={14} /></a> : <b>{ad.name}</b>}
      <span>{t.ad}</span>
    </div>)}
  </aside>
}
