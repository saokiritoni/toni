
/**
 * About 은 소프트 스킬을 행동으로 보여 준다. 제목은 태도 한 문장, 본문은 실제 장면이다.
 * 근거는 aoc 기록(2026-12-09 확인)과 이 사이트의 블로그 글이다. 제안이 채택됐다고는 쓰지 않는다
 */
const ABOUT_ITEMS = [
  {
    title: '문제를 먼저 찾아 방향을 제안합니다.',
    body: '일부 사용자에게만 비용이 크게 드는 구조를 발견해 먼저 문제로 꺼낸 경험이 있습니다. 개발 환경에서 비용을 직접 확인하고, 결정할 질문을 좁힌 선택지와 대응안을 함께 제시했습니다.',
  },
  {
    title: '협업에는 편안한 소통이 필요합니다.',
    body: '같은 용어를 파트마다 다르게 이해하면 소통이 어긋납니다. 그래서 기획과 엇갈린 용어를 하나로 합의하고, 인계 문서에 용어 항목으로 남겼습니다.',
  },
  {
    title: '내가 겪은 문제를 동료가 다시 겪지 않도록',
    body: '같은 문제가 되풀이되는 것은 한 사람의 실수보다 구조의 문제라고 생각합니다. 그래서 겪은 문제를 각자의 기억에 맡기지 않고, 팀이 매번 따르는 규칙과 절차로 남겨 다음 사람이 같은 자리에서 막히지 않게 합니다.',
  },
]

export default function About() {
  return (
    <section className="section" id="about" aria-labelledby="about-title">
      <div className="container-inner">
        <div className="section-head" data-reveal>
          <h2 className="section-title" id="about-title">
            About
          </h2>
        </div>
        <div className="about-cols">
          {ABOUT_ITEMS.map(({ title, body }, i) => (
            <div className="about-col" data-reveal key={i}>
              <span className="about-idx">{String(i + 1).padStart(2, '0')}</span>
              <h3 className="about-title">{title}</h3>
              <p>{body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
