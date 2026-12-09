import { Collapse } from 'antd'
import { useRef, type ReactNode } from 'react'
import { prefersReducedMotion } from '../hooks/useReducedMotion'

type Part = { title: string; content: ReactNode }

/** antd Collapse 의 펼치기 시간(motionDurationMid 0.2초)보다 조금 길게 기다린다 */
const EXPAND_MS = 240

/**
 * 상세 모달의 "진행한 일"을 Part 단위로 접고 펼친다 (antd Collapse).
 * 처음에는 모두 접어 두어 Part 제목만 훑게 하고, Part 를 펼치면 그 Part 머리가 모달 본문 맨 위에 오도록 스크롤한다.
 */
export default function WorkParts({ parts }: { parts: Part[] }) {
  const wrap = useRef<HTMLDivElement>(null)
  const openKeys = useRef<string[]>([])

  const onChange = (keys: string[] | string) => {
    const next = Array.isArray(keys) ? keys : [keys]
    const opened = next.find((k) => !openKeys.current.includes(k))
    openKeys.current = next
    if (!opened) return
    // 펼치기 애니메이션이 시작할 때는 아직 본문이 짧아 끝까지 스크롤할 수 없으므로, 다 펼친 뒤 그 Part 머리를 모달 본문 맨 위로 옮긴다
    const index = Number(opened.replace('part-', '')) - 1
    const item = wrap.current?.querySelectorAll<HTMLElement>('.ant-collapse-item')[index]
    const reduce = prefersReducedMotion()
    window.setTimeout(() => item?.scrollIntoView({ block: 'start', behavior: reduce ? 'auto' : 'smooth' }), reduce ? 0 : EXPAND_MS)
  }

  return (
    <div ref={wrap}>
      <Collapse
        className="work-parts"
        defaultActiveKey={[]}
        onChange={onChange}
        expandIconPlacement="end"
        items={parts.map((part, i) => ({
          key: `part-${i + 1}`,
          label: (
            <span className="work-part-label">
              <span className="work-part-no">Part {i + 1}</span>
              <span className="work-part-title">{part.title}</span>
            </span>
          ),
          children: part.content,
        }))}
      />
    </div>
  )
}
