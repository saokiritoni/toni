import { BLOG_URL, EMAIL, GITHUB_URL } from '../data/profile'

const LINKS = [
  { label: 'GitHub', href: GITHUB_URL },
  { label: '블로그', href: BLOG_URL },
]

/** 한 줄 푸터: 왼쪽 저작권, 오른쪽 이메일과 외부 링크. 좁은 화면은 링크 줄을 위에 둔다 */
export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container-inner">
        <div className="footer-row">
          <p className="footer-copy">© 2026 이소은</p>
          <nav className="footer-links" aria-label="연락처와 외부 링크">
            <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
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
