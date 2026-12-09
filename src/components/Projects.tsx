import { Fragment, type MouseEvent } from 'react'
import { FEATURED, OTHER_PROJECTS, type OtherProject, type ProjectKey } from '../data/projects'
import { RoleChips, TechChips } from './Chips'

type OpenHandler = (key: ProjectKey) => void

/**
 * AdOnChat 카드. 상세 페이지로 옮겨 가므로 제목을 실제 링크(<a href>)로 두고, 링크의 ::after 가 카드 전체를 덮어 어디를 눌러도 이동한다.
 * 위에는 소개와 오른쪽 ↗ 아이콘 버튼, 아래에는 영역별 요약 세 칸을 둔다. 버튼은 카드 전체가 눌린다는 표시일 뿐이라 화면 낭독기에서는 숨긴다.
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
      <div className="feat-head">
        <div className="feat-intro">
          <span className="project-org">{p.org}</span>
          <h3 className="feat-title">
            <a className="pcard-link" href="/projects/adonchat" onClick={onClick}>
              {p.title}
            </a>
          </h3>
          <p className="feat-catch">{p.catch}</p>
          <p className="feat-period">{p.period}</p>
        </div>
        <span className="feat-cta" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M7 17 17 7M9 7h8v8" />
          </svg>
        </span>
      </div>
      {/* 영역마다 맡은 일과 그 영역의 기술을 한 칸씩 나란히 둔다 */}
      <ul className="feat-points">
        {p.points.map((pt) => (
          <li key={pt.label}>
            <strong className="feat-point-label">{pt.label}</strong>
            <span className="feat-point-text">{pt.text}</span>
            <TechChips tech={pt.tech} className="feat-chips" />
          </li>
        ))}
      </ul>
    </article>
  )
}

/**
 * 그 밖의 프로젝트 목록의 한 줄. 제목을 <button> 으로 두고, 버튼의 ::after 가 줄 전체를 덮어 상세 모달을 연다.
 * 줄 사이는 가는 구분선으로 나누고, 누를 수 있다는 표시는 화살표 없이 hover 때의 옅은 면과 제목 색으로 준다.
 */
function OtherRow({ project: p, onOpen }: { project: OtherProject; onOpen: OpenHandler }) {
  return (
    <li className="orow">
      <div className="orow-main">
        <span className="project-org">{p.org}</span>
        <div className="orow-titleline">
          <h4 className="orow-title">
            <button type="button" className="pcard-link" aria-haspopup="dialog" onClick={() => onOpen(p.key)}>
              {p.title}
            </button>
          </h4>
          <RoleChips roles={p.roles} />
        </div>
        <p className="orow-summary">
          {/* \n 자리에서 넓은 화면만 줄을 바꾼다. 좁은 화면에서는 줄바꿈을 숨기고 앞의 띄어쓰기로 이어 읽는다 */}
          {p.summary.split('\n').map((line, i) => (
            <Fragment key={i}>
              {i > 0 && (
                <>
                  {' '}
                  <br className="br-wide" />
                </>
              )}
              {line}
            </Fragment>
          ))}
        </p>
        <TechChips tech={p.stack} className="orow-stack" />
      </div>
    </li>
  )
}

export default function Projects({ onOpen }: { onOpen: OpenHandler }) {
  return (
    <section className="section" id="projects" aria-labelledby="projects-title">
      <div className="container-inner">
        <div className="section-head" data-reveal>
          <h2 className="section-title" id="projects-title">
            Projects
          </h2>
        </div>
        <p className="projects-label" data-reveal>대표 프로젝트</p>
        <FeaturedCard onOpen={onOpen} />
        <div className="others" data-reveal>
          <h3 className="projects-label">그 밖의 프로젝트</h3>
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
