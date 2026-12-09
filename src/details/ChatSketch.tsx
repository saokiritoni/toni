/**
 * 채팅 화면을 단순한 면으로 그린 설명 그림. AdOnChat 상세 페이지 Frontend 사례에서만 쓴다.
 * 실제 화면 캡처가 아니라 말풍선, 입력창, 영역 경계만 그리고, 동작은 CSS 애니메이션(transform, opacity)으로 되풀이한다.
 * rerender: 진입할 때 smooth 스크롤이 내려가는 동안 말풍선 전체가 다시 그려지던 화면과, 바로 바닥에서 시작하는 화면
 * paging: 최근 대화만 먼저 보이고, 위로 스크롤하면 이전 기록을 이어서 조회하는 화면
 * contain: 글자를 입력할 때마다 목록까지 다시 계산되던 화면과, 목록을 contain 으로 분리한 화면
 * 모션 감소 설정에서는 global.css 가드가 애니메이션을 끄고, 기본 스타일이 그 상태의 정지 그림이 된다.
 */
type Variant = 'rerender' | 'paging' | 'contain'
type Bubble = { me: boolean; w: number }

const LONG: Bubble[] = [
  { me: true, w: 46 },
  { me: false, w: 78 },
  { me: false, w: 60 },
  { me: true, w: 38 },
  { me: false, w: 72 },
  { me: true, w: 52 },
  { me: false, w: 66 },
  { me: false, w: 48 },
  { me: true, w: 40 },
]

function Bubbles({ items, hot = false }: { items: Bubble[]; hot?: boolean }) {
  return (
    <>
      {items.map((b, i) => (
        <span
          key={i}
          className={`cs-b${b.me ? ' me' : ''}${hot ? ' hot' : ''}`}
          style={{ width: `${b.w}%` }}
        />
      ))}
    </>
  )
}

function Input({ typing = false }: { typing?: boolean }) {
  return (
    <span className={typing ? 'cs-input tall' : 'cs-input'}>
      {typing && (
        <>
          <span className="cs-line one" />
          <span className="cs-line two" />
        </>
      )}
    </span>
  )
}

function Rerender({ label }: { label: string }) {
  return (
    <figure className="cs-fig" aria-label={label}>
      <div className="cs-row">
        <div className="cs-col">
          <span className="cs-cap">Before</span>
          <div className="cs-frame">
            <div className="cs-view">
              <div className="cs-list scrolling">
                <Bubbles items={LONG} hot />
              </div>
            </div>
            <Input />
            <span className="cs-tag miss">바닥까지 스크롤하는 동안 말풍선 전체를 계속 다시 그려요</span>
          </div>
        </div>
        <div className="cs-col">
          <span className="cs-cap">After</span>
          <div className="cs-frame">
            <div className="cs-view">
              <div className="cs-list at-bottom">
                <Bubbles items={LONG} />
              </div>
            </div>
            <Input />
            <span className="cs-tag key">처음부터 바닥에서 시작하고, 말풍선은 다시 그리지 않아요</span>
          </div>
        </div>
      </div>
    </figure>
  )
}

function Paging({ label }: { label: string }) {
  return (
    <figure className="cs-fig" aria-label={label}>
      <div className="cs-frame narrow">
        <div className="cs-view tall">
          <div className="cs-list paging">
            <div className="cs-older">
              <span className="cs-zone">이전 기록</span>
              <span className="cs-older-items">
                <Bubbles items={LONG.slice(5, 8)} />
              </span>
            </div>
            <div className="cs-recent">
              <span className="cs-zone">최근 질문 20개와 답변</span>
              <Bubbles items={LONG.slice(0, 4)} />
            </div>
          </div>
        </div>
        <Input />
        <span className="cs-zone">위로 스크롤하면 이전 기록을 이어서 조회해요</span>
      </div>
    </figure>
  )
}

function Contain({ label }: { label: string }) {
  const items = LONG.slice(0, 4)
  return (
    <figure className="cs-fig" aria-label={label}>
      <div className="cs-row">
        <div className="cs-col">
          <span className="cs-cap">Before</span>
          <div className="cs-frame">
            <div className="cs-list plain">
              <Bubbles items={items} hot />
            </div>
            <Input typing />
            <span className="cs-tag miss">한 글자마다 목록까지 레이아웃을 다시 계산해요</span>
          </div>
        </div>
        <div className="cs-col">
          <span className="cs-cap">After</span>
          <div className="cs-frame">
            <div className="cs-list plain cs-contain">
              <span className="cs-zone key">
                <code>contain: strict</code>
              </span>
              <Bubbles items={items} />
            </div>
            <Input typing />
            <span className="cs-tag key">입력해도 목록 안은 다시 계산하지 않아요</span>
          </div>
        </div>
      </div>
    </figure>
  )
}

export default function ChatSketch({ variant, label }: { variant: Variant; label: string }) {
  if (variant === 'rerender') return <Rerender label={label} />
  if (variant === 'paging') return <Paging label={label} />
  return <Contain label={label} />
}
