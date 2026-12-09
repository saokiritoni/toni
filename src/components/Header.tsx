import { GithubOutlined, MenuOutlined } from '@ant-design/icons'
import { Anchor, Button, Drawer } from 'antd'
import { useEffect, useState, type MouseEvent } from 'react'
import { BLOG_URL, GITHUB_URL, NAV_SECTIONS } from '../data/profile'
import { scrollToElement, scrollToY } from '../lib/scroll'
import ThemeToggle from './ThemeToggle'
import TistoryIcon from './TistoryIcon'

const HEADER_HEIGHT = 64
const ANCHOR_ITEMS = NAV_SECTIONS.map((s) => ({ key: s.id, href: `#${s.id}`, title: s.label }))

/** 주소 이동을 앱이 직접 처리하는 링크. 새 탭 열기(Ctrl, Cmd, Shift, 가운데 버튼)는 브라우저에 맡긴다 */
function appLink(go?: () => void) {
  return (e: MouseEvent<HTMLAnchorElement>) => {
    if (!go || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return
    e.preventDefault()
    go()
  }
}

/**
 * 섹션 메뉴의 링크 이동을 antd Anchor 대신 짧은 스크롤로 처리한다. Anchor 의 클릭 처리보다 먼저(캡처 단계) 가로채서,
 * Anchor 는 지금 섹션 표시만 맡는다. 해시는 기록을 쌓지 않고 바꾼다
 */
function onSectionLinkCapture(after?: () => void) {
  return (e: MouseEvent<HTMLElement>) => {
    const link = (e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]')
    const id = link?.getAttribute('href')?.slice(1)
    const section = id ? document.getElementById(id) : null
    if (!section || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return
    e.preventDefault()
    e.stopPropagation()
    window.history.replaceState(window.history.state, '', `#${id}`)
    scrollToElement(section)
    after?.()
  }
}

/**
 * 고정 헤더. page(상세 페이지 제목)가 있으면 섹션 메뉴를 숨기고 로고만 둔다. 목록으로 돌아가는 버튼은 상세 페이지 아래에 떠 있다.
 * 로고는 첫 화면 맨 위로, Projects 는 보던 프로젝트 목록으로 간다. 좁은 화면에서는 경로 대신 "← 프로젝트" 하나만 둔다.
 */
export default function Header({ page, onHome }: { page?: string; onHome?: () => void }) {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header className={`site-header${scrolled ? ' scrolled' : ''}`}>
      <div className="container-inner">
        <div className="header-row">
          <div className="header-left">
            <a className="wordmark" href={page ? '/' : '#top'} aria-label="이소은의 포트폴리오 홈" onClick={page ? appLink(onHome) : appLink(() => scrollToY(0))}>
              이소은의 포트폴리오
            </a>
          </div>
          <div className="header-right">
            {/* antd Anchor 가 스크롤 위치에 맞춰 현재 섹션을 표시하고, 고정 헤더 높이만큼 비켜서 스크롤한다 */}
            {!page && (
              <div className="nav-anchor-wrap" onClickCapture={onSectionLinkCapture()}>
              <Anchor
                className="nav-anchor"
                direction="horizontal"
                affix={false}
                targetOffset={HEADER_HEIGHT + 8}
                bounds={HEADER_HEIGHT}
                items={ANCHOR_ITEMS}
              />
              </div>
            )}
            <Button className="nav-ext nav-blog" type="primary" href={BLOG_URL} target="_blank" rel="noopener" icon={<TistoryIcon />}>
              블로그
            </Button>
            <Button className="nav-ext" type="primary" href={GITHUB_URL} target="_blank" rel="noopener" icon={<GithubOutlined />}>
              GitHub
            </Button>
            <ThemeToggle />
            {!page && (
              <Button
                className="nav-toggle"
                icon={<MenuOutlined />}
                aria-label="메뉴 열기"
                aria-expanded={menuOpen}
                onClick={() => setMenuOpen(true)}
              />
            )}
          </div>
        </div>
      </div>

      <Drawer
        className="nav-drawer"
        rootClassName="nav-drawer-root"
        placement="right"
        size={280}
        title="이소은의 포트폴리오"
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
      >
        <div onClickCapture={onSectionLinkCapture(() => setMenuOpen(false))}>
          <Anchor affix={false} targetOffset={HEADER_HEIGHT + 8} items={ANCHOR_ITEMS} />
        </div>
        <div className="nav-drawer-actions">
          <Button block type="primary" href={BLOG_URL} target="_blank" rel="noopener" icon={<TistoryIcon />}>
            블로그
          </Button>
          <Button block type="primary" href={GITHUB_URL} target="_blank" rel="noopener" icon={<GithubOutlined />}>
            GitHub
          </Button>
        </div>
      </Drawer>
    </header>
  )
}
