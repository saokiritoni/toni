import { Modal } from 'antd'
import { useEffect, useState, type UIEvent } from 'react'
import { ALL_PROJECTS, type ProjectKey } from '../data/projects'
import { DETAILS } from '../details'

type Props = {
  openKey: ProjectKey | null
  onClose: () => void
}

/** 모달 머리. 색 띠 없이 개발한 곳과 제목을 글자 위계로만 둔다. 본문을 내리면 아래 구분선이 나타난다 */
function ModalHead({ org, title, scrolled }: { org: string; title: string; scrolled: boolean }) {
  return (
    <div className={`pm-head${scrolled ? ' is-scrolled' : ''}`}>
      <span className="project-org">{org}</span>
      <span className="pm-title">{title}</span>
    </div>
  )
}

/**
 * 프로젝트 상세 모달 (antd Modal).
 * 포커스 가두기·ESC·배경 클릭·배경 스크롤 잠금·닫은 뒤 카드로 포커스 되돌리기는 antd Modal 이 처리한다.
 */
export default function ProjectModal({ openKey, onClose }: Props) {
  // 닫힘 애니메이션 동안에도 내용을 남겨 두려고, 마지막으로 연 프로젝트를 따로 기억한다.
  const [shownKey, setShownKey] = useState<ProjectKey | null>(null)
  // 본문이 맨 위에서 내려갔는지. 머리와 본문 사이 구분선을 이때만 보여 준다
  const [scrolled, setScrolled] = useState(false)
  if (openKey !== null && openKey !== shownKey) {
    setShownKey(openKey)
    setScrolled(false)
  }
  // 모달이 열려 있는 동안 뒤의 페이지를 살짝 물러나게 한다(global.css 의 html.modal-open)
  const open = openKey !== null
  // 물러나는 기준점은 지금 보고 있는 화면의 가운데다. 요소마다 자기 위쪽 끝에서 그 지점까지의 거리로 적는다
  useEffect(() => {
    if (open) {
      const center = window.scrollY + window.innerHeight / 2
      document.querySelectorAll<HTMLElement>('#root > main, #root > .site-footer').forEach((el) => {
        el.style.transformOrigin = `50% ${center - (el.getBoundingClientRect().top + window.scrollY)}px`
      })
    }
    document.documentElement.classList.toggle('modal-open', open)
    return () => document.documentElement.classList.remove('modal-open')
  }, [open])
  // 스크롤 이벤트는 거슬러 오르지 않으므로, 모달 전체를 감싼 요소에서 캡처 단계로 본문 스크롤을 받는다
  const onScrollCapture = (e: UIEvent<HTMLDivElement>) => {
    const el = e.target as HTMLElement
    if (el.classList.contains('modal-body')) setScrolled(el.scrollTop > 4)
  }

  const project = ALL_PROJECTS.find((p) => p.key === shownKey)
  const Detail = shownKey ? DETAILS[shownKey] : null

  return (
    <Modal
      rootClassName="project-modal"
      open={openKey !== null}
      title={project && <ModalHead key={project.key} org={project.org} title={project.modalTitle} scrolled={scrolled} />}
      transitionName="pm-pop"
      modalRender={(node) => <div onScrollCapture={onScrollCapture}>{node}</div>}
      onCancel={onClose}
      afterClose={() => setShownKey(null)}
      footer={null}
      width={840}
      centered
      destroyOnHidden
      classNames={{ body: 'modal-body' }}
      closable={{ 'aria-label': '상세 닫기' }}
    >
      {Detail && <Detail key={shownKey} />}
    </Modal>
  )
}
