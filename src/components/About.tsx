
/**
 * About 은 소프트 스킬을 행동으로 보여 준다. 제목은 태도 한 문장, 본문은 실제 장면이다.
 * 근거는 aoc 기록(2026-12-09 확인)과 이 사이트의 블로그 글이다. 제안이 채택됐다고는 쓰지 않는다
 */
const ABOUT_ITEMS = [
  {
    title: '문제를 먼저 찾아 방향을 제안해요.',
    body: '기술 문제라도 어떻게 풀지는 결국 비용과 우선순위로 정해진다고 생각합니다. 그래서 문제를 발견하면 먼저 꺼내고, 직접 확인한 근거와 함께 고를 수 있는 선택지를 정리해 결정이 빨라지게 합니다.',
  },
  {
    title: '협업에는 편안한 소통이 필요해요.',
    body: '소통이 답답해지는 순간은 바로 같은 단어를 두고 서로 다른 것을 떠올릴 때입니다. 기획, 디자인 등 다른 파트의 동료와 용어가 맞지 않으면 그 자리에서 하나로 합의하고, 동료 모두가 같은 기준을 볼 수 있도록 문서화합니다.',
  },
  {
    title: '내가 겪은 문제를 동료는 다시 겪지 않도록.',
    body: '같은 문제가 되풀이되는 것은, 한 사람의 실수라기보다 구조의 문제에 가깝습니다. 개인이 겪은 문제를 각자의 기억에 맡기지 않고, 팀의 규칙과 절차로 남겨 동료가 나와 같은 자리에서 막히지 않게 합니다.',
  },
]

export default function About() {
  return (
    <section className="section" id="about" aria-labelledby="about-title">
      <div className="container-inner">
        <div className="section-head" data-reveal>
          <h2 className="section-title" id="about-title">
            소개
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
