import type { ReactNode } from 'react'

type Cell = {
  /** 몇 번째 시점인지. 1부터 세고, 같은 행은 같은 시점에 일어나는 일이다 */
  row: number
  /** 어느 요청의 단계인지. both 는 두 열에 걸친 결과 */
  col: 0 | 1 | 'both'
  /** 여러 시점에 걸치는 단계(락 대기 등)의 행 수 */
  span?: number
  title: ReactNode
  sub?: ReactNode
  /** miss: 문제가 생기는 단계, key: 해결의 핵심 단계, wait: 기다리는 구간 */
  tone?: 'miss' | 'key' | 'wait'
  /** 다른 요청의 단계가 끝나야 시작되는 경우 화살표 옆에 붙이는 짧은 설명 (예: A 커밋 후) */
  via?: string
}

/** 같은 열(두 열에 걸친 칸은 아무 열)에서 이 칸보다 앞선 단계가 있으면 위에서 내려오는 화살표를 그린다 */
function hasPrev(cells: Cell[], c: Cell) {
  return cells.some(
    (o) => o !== c && o.row + (o.span ?? 1) - 1 < c.row && (c.col === 'both' || o.col === 'both' || o.col === c.col),
  )
}

type Panel = { label: string; cells: Cell[] }

/**
 * 동시에 실행되는 두 요청을 열로, 시간 순서를 행으로 나눈 그림.
 * 같은 행에 놓인 단계는 같은 시점에 일어난 일이고, 위에서 아래로 시간이 흐른다.
 * 같은 열의 앞 단계에서 내려오는 화살표를 그리고, 다른 요청을 기다린 단계는 via 로 그 조건을 화살표 옆에 적는다.
 * 단계 모양과 색은 FlowDiagram 과 같은 flow-* 스타일을 쓴다.
 */
export default function ThreadDiagram({
  label,
  actors,
  panels,
}: {
  label: string
  actors: [string, string]
  panels: Panel[]
}) {
  return (
    <figure className="pd-flow" aria-label={label}>
      {panels.map((p) => (
        <div className="flow-lane" key={p.label}>
          <span className="flow-lane-label">{p.label}</span>
          <div className="td-grid">
            <span className="td-head" style={{ gridColumn: 1 }}>
              {actors[0]}
            </span>
            <span className="td-head" style={{ gridColumn: 2 }}>
              {actors[1]}
            </span>
            {p.cells.map((c, i) => (
              <div
                key={i}
                className={c.tone ? `flow-step td-cell ${c.tone}` : 'flow-step td-cell'}
                style={{
                  gridRow: `${c.row + 1} / span ${c.span ?? 1}`,
                  gridColumn: c.col === 'both' ? '1 / span 2' : c.col + 1,
                }}
              >
                {(hasPrev(p.cells, c) || c.via) && (
                  <span className={c.via ? 'td-arrow via' : 'td-arrow'} aria-hidden="true">
                    ↓{c.via && <em>{c.via}</em>}
                  </span>
                )}
                <strong>{c.title}</strong>
                {c.sub && <span className="flow-sub">{c.sub}</span>}
              </div>
            ))}
          </div>
        </div>
      ))}
    </figure>
  )
}
