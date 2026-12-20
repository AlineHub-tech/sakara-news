import React, { useContext } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { LanguageContext } from '../context/LanguageContext.jsx'

const documents = {
  privacy: {
    eyebrow: 'YOUR PRIVACY',
    title: 'Privacy policy',
    intro: 'This draft explains how SAKARA NEWS intends to handle information when the platform is connected to its publishing services.',
    sections: [
      ['Information you provide', 'When newsletter and account services are enabled, we may collect the information you submit, such as an email address or account details. Only information needed to provide the requested service should be collected.'],
      ['How information is used', 'Information may be used to deliver requested updates, operate the platform, protect accounts and improve the reader experience. We do not sell personal information.'],
      ['Your choices', 'You should be able to unsubscribe from email updates and request access, correction or deletion of your personal information by contacting the publication.'],
      ['Contact and updates', 'This draft should be reviewed and completed with the publication’s legal contact and actual data practices before launch. Changes to this notice will be published on this page.'],
    ],
  },
  terms: {
    eyebrow: 'READER INFORMATION',
    title: 'Terms of service',
    intro: 'These draft terms describe the intended use of the SAKARA NEWS website. They should be reviewed before the platform is launched publicly.',
    sections: [
      ['Using this website', 'You may use the website to read and share links to published reporting for personal, non-commercial purposes. Do not misuse the website or interfere with its operation.'],
      ['Editorial content', 'Articles are published for general information. Content may be updated as reporting develops. Republishing or commercially using material requires permission from the relevant rights holder.'],
      ['Reader submissions', 'If comments or other submissions are enabled, you remain responsible for the material you submit. Do not submit unlawful, misleading, abusive or personally sensitive information.'],
      ['Contact and updates', 'These draft terms should be reviewed against the publication’s actual services and contact details before launch. Updated terms will be published on this page.'],
    ],
  },
}

export default function LegalPage({ documentType }) {
  const { t } = useContext(LanguageContext)
  const document = documents[documentType] || documents.privacy
  return <article className="container legal-page">
    <div className="breadcrumbs"><Link to="/">SAKARA NEWS</Link><span>/</span><span>{document.title}</span></div>
    <span className="eyebrow">{document.eyebrow}</span>
    <h1>{document.title}</h1>
    <p className="legal-intro">{document.intro}</p>
    <p className="legal-review-note">PRE-LAUNCH DRAFT · This notice is a starting point and must be reviewed against actual publication practices.</p>
    <div className="legal-content">{document.sections.map(([heading, copy]) => <section key={heading}><h2>{heading}</h2><p>{copy}</p></section>)}</div>
    <Link to="/" className="back-link"><ArrowLeft size={15} />{t.back}</Link>
  </article>
}
