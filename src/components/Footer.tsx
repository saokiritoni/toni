import { BLOG_URL, EMAIL, GITHUB_URL } from '../data/profile'

const LINKS = [
  { label: 'GitHub', href: GITHUB_URL },
  { label: 'Blog', href: BLOG_URL },
]

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container-inner">
        <div className="footer-row">
          <div className="footer-brand">
            <div>
              <div className="wordmark footer-wordmark">
                Soeun Lee
              </div>
              <p className="footer-meta">
                <a href={`mailto:${EMAIL}`} className="footer-mail">
                  {EMAIL}
                </a>
                <br />© 2026 이소은 Soeun Lee
              </p>
            </div>
          </div>
          <nav className="footer-links" aria-label="외부 링크">
            {LINKS.map((l) => (
              <a key={l.label} href={l.href} target="_blank" rel="noopener">
                {l.label} <span aria-hidden="true">↗</span>
              </a>
            ))}
          </nav>
        </div>
      </div>
    </footer>
  )
}
