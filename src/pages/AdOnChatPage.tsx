import { LeftOutlined } from '@ant-design/icons'
import { RoleChips, TechChips } from '../components/Chips'
import { useCallback, useEffect, useRef, useState } from 'react'
import { FEATURED } from '../data/projects'
import { ADONCHAT_GROUPS, ADONCHAT_SUMMARY } from '../details/adonchatCases'
import { scrollToElement } from '../lib/scroll'

/** 목차 항목. 묶음마다 사례 제목을 올린다 */
const TOC = ADONCHAT_GROUPS.map((g) => ({
  key: g.key,
  label: g.label,
  items: g.parts.map((part) => ({ id: part.id, title: part.title })),
}))
const CASE_IDS = TOC.flatMap((g) => g.items.map((it) => it.id))
/** 예전 Backend 사례 주소(감사 이력, 운영자 강등, 인증정보 중복 등록). 세 사례를 합친 데이터 정합성과 감사 이력 사례로 옮긴다 */
const LEGACY_IDS: Record<string, string> = { 'ai-2': 'ai-1', 'be-1': 'be-data', 'be-s1': 'be-data', 'be-s2': 'be-data' }

/**
 * 목차에서 지금 읽는 사례를 표시한다. 화면 위쪽 1/3 선을 지난 마지막 사례가 지금 읽는 사례이고,
 * 페이지 끝에 닿으면 그 선까지 올라오지 못하는 마지막 사례를 고른다.
 * 목차를 눌러 이동하는 동안에는 지나가는 사례로 표시가 흔들리지 않도록, 누른 사례를 스크롤이 끝날 때까지 유지한다.
 */
function useCurrentCase() {
  const [current, setCurrent] = useState(CASE_IDS[0])
  const target = useRef<string | null>(null)
  useEffect(() => {
    const onScroll = () => {
      if (target.current) return
      const line = window.innerHeight / 3
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2
      let found = CASE_IDS[0]
      for (const id of CASE_IDS) {
        const el = document.getElementById(id)
        if (el && (el.getBoundingClientRect().top <= line || (atEnd && el.getBoundingClientRect().top < window.innerHeight))) found = id
      }
      setCurrent(found)
    }
    let release = 0
    const onScrollEnd = () => {
      window.clearTimeout(release)
      release = window.setTimeout(() => {
        target.current = null
        onScroll()
      }, 120)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('scroll', onScrollEnd, { passive: true })
    return () => {
      window.clearTimeout(release)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('scroll', onScrollEnd)
    }
  }, [])

  /** 목차 링크로 이동한다. 해시는 기록을 쌓지 않고 바꿔서, 뒤로 가기 한 번이면 프로젝트 목록으로 돌아간다 */
  const jumpTo = useCallback((id: string) => {
    const el = document.getElementById(id)
    if (!el) return
    target.current = id
    setCurrent(id)
    window.history.replaceState(window.history.state, '', `#${id}`)
    scrollToElement(el, parseFloat(getComputedStyle(el).scrollMarginTop))
    // 키보드로 이동한 사람이 이어서 Tab 을 누르면 그 사례 안에서 계속하도록 초점도 옮긴다
    el.focus({ preventScroll: true })
    // 이미 그 자리에 있어서 스크롤이 일어나지 않으면 바로 풀어 준다
    window.setTimeout(() => {
      if (target.current === id && Math.abs(el.getBoundingClientRect().top - parseFloat(getComputedStyle(el).scrollMarginTop)) < 2) target.current = null
    }, 50)
  }, [])

  // 주소에 사례 해시를 달고 바로 들어오면, 페이지 청크를 그린 뒤 그 사례로 옮긴다. 예전 사례 주소는 합쳐진 사례로 바꾼다
  useEffect(() => {
    const hash = window.location.hash.slice(1)
    const id = LEGACY_IDS[hash] ?? hash
    if (!id || !CASE_IDS.includes(id)) return
    if (id !== hash) window.history.replaceState(window.history.state, '', `#${id}`)
    document.getElementById(id)?.scrollIntoView({ block: 'start', behavior: 'instant' })
  }, [])

  return [current, jumpTo] as const
}

/**
 * AdOnChat 상세 페이지. 사례가 많아 모달 대신 한 페이지에 두고, 데스크톱에서는 왼쪽에 사례 목차를 고정한다.
 * 사례 본문은 접지 않고 구현 상세만 접는다.
 */
export default function AdOnChatPage({ onBack }: { onBack: () => void }) {
  const p = FEATURED
  const [current, jumpTo] = useCurrentCase()
  const titleRef = useRef<HTMLHeadingElement>(null)

  // 카드에서 옮겨 오면 초점이 사라진 카드에 남지 않도록 페이지 제목으로 옮긴다. 주소에 사례 해시가 있으면 그 사례가 초점을 받는다
  useEffect(() => {
    if (!window.location.hash) titleRef.current?.focus({ preventScroll: true })
  }, [])

  useEffect(() => {
    const prev = document.title
    document.title = `${p.title} | 이소은 Soeun Lee`
    return () => {
      document.title = prev
    }
  }, [p.title])

  return (
    <main className="pp" id="top">
      <div className="container-inner">
        {/* 색 띠 배너 없이 페이지 글자로 머리를 세운다 */}
        <header className="pp-intro">
          <div className="pp-hero">
            <span className="pp-org">{p.org}</span>
            <h1 className="pp-title" tabIndex={-1} ref={titleRef}>
              {p.title}
            </h1>
          </div>
          <p className="pp-catch">{p.catch}</p>
          <div className="pp-meta">
            <RoleChips roles={p.roles} />
            <span>{p.period}</span>
          </div>
          {/* 카드 미리보기와 같은 영역별 요약이지만, 여기서는 아래 목차와 겹쳐 보이지 않도록 구분선 없는 짧은 불릿으로 둔다 */}
          <ul className="pp-scope" aria-label="맡은 영역">
            {p.points.map((pt) => (
              <li key={pt.label}>
                <strong>{pt.label}</strong> {pt.text}
              </li>
            ))}
          </ul>
          {/* AI 가 사례 다섯 개를 한 줄씩 줄인 요약. 처음에는 펼쳐 두고, 제목을 눌러 접고 펼친다. 항목을 누르면 그 사례로 옮긴다 */}
          <details className="pp-summary" open>
            <summary className="pp-summary-title">
              {/* AI 가 쓴 글임을 알리는 반짝임 아이콘. 장식 아이콘 금지 규칙의 예외로 사용자가 요청했다 */}
              <svg className="pp-summary-icon" viewBox="0 0 24 24" width="26" height="26" aria-hidden="true">
                <defs>
                  <linearGradient id="pp-summary-grad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0" className="pp-grad-from" />
                    <stop offset="1" className="pp-grad-to" />
                  </linearGradient>
                </defs>
                <path d="M12 2.5c.5 4.6 2.4 6.5 7 7-4.6.5-6.5 2.4-7 7-.5-4.6-2.4-6.5-7-7 4.6-.5 6.5-2.4 7-7Z" />
                <path d="M19 14.5c.25 2.1 1.15 3 3.25 3.25-2.1.25-3 1.15-3.25 3.25-.25-2.1-1.15-3-3.25-3.25 2.1-.25 3-1.15 3.25-3.25Z" />
              </svg>
              AI 요약
              <svg className="pp-summary-chevron" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
                <path d="m6 9 6 6 6-6" />
              </svg>
            </summary>
            <ul>
              {ADONCHAT_SUMMARY.map((it) => (
                <li key={it.target}>
                  <a
                    href={`#${it.target}`}
                    onClick={(e) => {
                      e.preventDefault()
                      jumpTo(it.target)
                    }}
                  >
                    {it.label}
                  </a>
                  <p>{it.text}</p>
                </li>
              ))}
            </ul>
          </details>
        </header>

        <div className="pp-layout">
          <nav className="pp-toc" aria-label="사례 목차">
            {TOC.map((g) => (
              <div key={g.key}>
                <span className="pp-toc-group">{g.label}</span>
                <ol>
                  {g.items.map(({ id, title }) => {
                    const isCurrent = current === id
                    return (
                      <li key={id}>
                        <a
                          href={`#${id}`}
                          className={isCurrent ? 'is-current' : undefined}
                          aria-current={isCurrent ? 'location' : undefined}
                          onClick={(e) => {
                            e.preventDefault()
                            jumpTo(id)
                          }}
                        >
                          {title}
                        </a>
                      </li>
                    )
                  })}
                </ol>
              </div>
            ))}
          </nav>

          <div className="pp-body">
            {ADONCHAT_GROUPS.map((g) => (
              <section key={g.key} className="pp-group" aria-labelledby={`${g.key}-title`}>
                <h2 className="pp-group-title" id={`${g.key}-title`}>
                  {g.label}
                </h2>
                {g.intro && <div className="pp-group-intro">{g.intro}</div>}
                <TechChips tech={g.tech} />
                {g.parts.map((part) => (
                  <article key={part.id} className="pp-case" id={part.id} tabIndex={-1}>
                    <h3 className="pp-case-title">{part.title}</h3>
                    {part.content}
                  </article>
                ))}
              </section>
            ))}
          </div>
        </div>
      </div>
      {/* 어디까지 읽었든 한 번에 돌아가도록 화면 아래 가운데에 떠 있는 목록 버튼. 헤더 경로와 본문 끝 링크를 대신한다 */}
      <a
        className="pp-back"
        href="/#projects"
        onClick={(e) => {
          if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return
          e.preventDefault()
          onBack()
        }}
      >
        <LeftOutlined aria-hidden="true" /> 프로젝트 목록
      </a>
    </main>
  )
}
