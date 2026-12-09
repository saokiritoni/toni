import type { MouseEvent } from 'react'
import { FEATURED, OTHER_PROJECTS, type OtherProject, type ProjectKey } from '../data/projects'
import { PROJECT_PIXELS, SECTION_PIXELS } from '../data/pixels'
import PixelArt from './PixelArt'

type OpenHandler = (key: ProjectKey) => void

/** 카드를 누르면 상세가 열린다는 표시. 카드 전체가 눌리므로 글자만 보여 준다 */
function MoreLabel() {
  return (
    <span className="card-more" aria-hidden="true">
      자세히 보기 <span className="card-more-arrow">→</span>
    </span>
  )
}

/**
 * AdOnChat 카드. 상세 페이지로 옮겨 가므로 제목을 실제 링크(<a href>)로 두고, 링크의 ::after 가 카드 전체를 덮어 어디를 눌러도 이동한다.
 * 새 탭 열기(Ctrl, Cmd, Shift, 가운데 버튼)는 브라우저에 맡긴다.
 */
function FeaturedCard({ onOpen }: { onOpen: OpenHandler }) {
  const p = FEATURED
  const onClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return
    e.preventDefault()
    onOpen(p.key)
  }
  return (
    <article className="pcard pcard-feat" data-reveal>
      <div className="feat-panel">
        <div className="feat-heading thumb-head">
          <div>
            <span className="project-org">{p.org}</span>
            <h3 className="feat-title">
              <a className="pcard-link" href="/projects/adonchat" onClick={onClick}>
                {p.title}
              </a>
            </h3>
          </div>
          <PixelArt pattern={PROJECT_PIXELS[p.key]} className="thumb-pixel" />
        </div>
        <p className="feat-catch">{p.catch}</p>
        {/* 기간과 기술은 패널 아래쪽에 모아, 위쪽의 제목과 부제가 먼저 읽히게 한다 */}
        <div className="feat-foot">
          <p className="feat-period">{p.period}</p>
          <p className="feat-tech">
            {p.tech.map((t, i) => (
              <span key={t}>
                <span className="nowrap">{i < p.tech.length - 1 ? `${t} /` : t}</span>{' '}
              </span>
            ))}
          </p>
        </div>
      </div>
      <div className="feat-body">
        <p className="feat-overview">{p.overview}</p>
        <ul className="feat-points">
          {p.points.map((pt) => (
            <li key={pt.label}>
              <strong className="feat-point-label">{pt.label}</strong>
              <span className="feat-point-text">{pt.text}</span>
            </li>
          ))}
        </ul>
        <MoreLabel />
      </div>
    </article>
  )
}

/**
 * 그 밖의 프로젝트 목록의 한 줄. 제목을 <button> 으로 두고, 버튼의 ::after 가 줄 전체를 덮어 상세 모달을 연다.
 * 상자와 구분선 없이 간격으로 나누고, 누를 수 있다는 표시는 hover 때의 옅은 면과 오른쪽 화살표로 준다.
 * 프로젝트 색(--tone)은 아이콘 타일에만 쓴다.
 */
function OtherRow({ project: p, onOpen }: { project: OtherProject; onOpen: OpenHandler }) {
  return (
    <li className={`orow tone-${p.thumb.tone}`}>
      <span className="orow-icon" aria-hidden="true">
        <PixelArt pattern={PROJECT_PIXELS[p.key]} cell={4} />
      </span>
      <div className="orow-main">
        <span className="project-org">{p.org}</span>
        <div className="orow-titleline">
          <h4 className="orow-title">
            <button type="button" className="pcard-link" aria-haspopup="dialog" onClick={() => onOpen(p.key)}>
              {p.title}
            </button>
          </h4>
          <ul className="orow-roles" aria-label="역할">
            {p.roles.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
        </div>
        <p className="orow-summary">{p.summary}</p>
        <p className="orow-stack">
          {/* 빗금을 앞 항목에 붙여, 줄이 바뀔 때 빗금으로 시작하는 줄이 생기지 않게 한다 */}
          {p.stack.map((s, i) => (
            <span key={s}>
              <span className="nowrap">{i < p.stack.length - 1 ? `${s} /` : s}</span>{' '}
            </span>
          ))}
        </p>
      </div>
      <span className="orow-arrow" aria-hidden="true">→</span>
    </li>
  )
}

export default function Projects({ onOpen }: { onOpen: OpenHandler }) {
  return (
    <section className="section" id="projects" aria-labelledby="projects-title">
      <div className="container-inner">
        <div className="section-head" data-reveal>
          <PixelArt pattern={SECTION_PIXELS.projects} cell={4} className="section-mark" />
          <h2 className="section-title" id="projects-title">
            Projects
          </h2>
        </div>
        <p className="projects-label" data-reveal>대표 프로젝트</p>
        <FeaturedCard onOpen={onOpen} />
        <div className="others" data-reveal>
          <h3 className="projects-label">
            그 밖의 프로젝트 <span className="projects-count">{OTHER_PROJECTS.length}</span>
          </h3>
          <ul className="others-list">
            {OTHER_PROJECTS.map((p) => (
              <OtherRow key={p.key} project={p} onOpen={onOpen} />
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
