import PixelArt from './PixelArt'
import { ABOUT_PIXELS, SECTION_PIXELS } from '../data/pixels'

/**
 * About 은 소프트 스킬을 행동으로 보여 준다. 제목은 태도 한 문장, 본문은 실제 장면이다.
 * 근거는 aoc 기록(2026-12-09 확인)과 이 사이트의 블로그 글이다. 제안이 채택됐다고는 쓰지 않는다
 */
const ABOUT_ITEMS = [
  {
    title: '문제를 먼저 찾아 방향을 제안합니다.',
    body: '서비스에서 일부 사용자에게만 비용이 더 많이 드는 구조를 먼저 문제로 제기했습니다. 이 구조를 기술적으로 해결하기 위해 근거를 직접 확인하고 대응안을 제시했습니다. 비즈니스적 의사결정이 필요한 일도 스스럼없이 먼저 공유합니다.',
  },
  {
    title: '협업에는 편안한 소통이 필요합니다.',
    body: '편안한 소통은 같은 용어를 같은 뜻으로 사용하는 데서 시작합니다. 파트마다 같은 용어를 다르게 이해하면 소통이 불편해집니다. 그래서 용어를 하나로 합의하고, 그 결과를 문서로 남겨 모두가 같은 기준을 보게 합니다.',
  },
  {
    title: '내가 겪은 문제를 동료가 다시 겪지 않도록',
    body: 'AI와 함께 일하는 시대에 가장 중요한 것은 개인이 겪은 문제를 팀이 반복해서 겪지 않게 하는 것입니다. 이를 위해 팀의 암묵지를 명확한 용어로 문서화하고, 사람과 AI가 같은 규칙에 따라 문서를 작성하고 읽고 개발하게 합니다.',
  },
]

export default function About() {
  return (
    <section className="section" id="about" aria-labelledby="about-title">
      <div className="container-inner">
        <div className="section-head" data-reveal>
          <PixelArt pattern={SECTION_PIXELS.about} cell={4} className="section-mark" />
          <h2 className="section-title" id="about-title">
            About
          </h2>
        </div>
        <div className="about-cols">
          {ABOUT_ITEMS.map(({ title, body }, i) => (
            <div className="about-col" data-reveal key={i}>
              <div className="about-card-top">
                <PixelArt pattern={ABOUT_PIXELS[i]} cell={7} />
                <span className="about-idx">{String(i + 1).padStart(2, '0')}</span>
              </div>
              <h3 className="about-title">{title}</h3>
              <p>{body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
