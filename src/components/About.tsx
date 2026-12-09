import PixelArt from './PixelArt'
import { ABOUT_PIXELS, SECTION_PIXELS } from '../data/pixels'

/**
 * About 은 소프트 스킬을 행동으로 보여 준다. 제목은 태도 한 문장, 본문은 실제 장면이다.
 * 근거는 aoc 기록(2026-12-09 확인)과 이 사이트의 블로그 글이다. 제안이 채택됐다고는 쓰지 않는다
 */
const ABOUT_ITEMS = [
  {
    title: '문제를 먼저 찾아 방향을 제안합니다.',
    body: '서비스에서 일부 사용자에게 비용이 몰리는 구조를 먼저 문제로 제기하고, 직접 확인한 근거와 대응안을 함께 제시했습니다. 기획 결정이 필요한 일은 선택지를 비교해 무엇을 정해야 하는지부터 좁혀 전달합니다.',
  },
  {
    title: '다른 파트와 용어부터 맞춥니다.',
    body: '같은 단어를 파트마다 다르게 이해해 소통이 엇갈렸을 때, 용어를 하나씩 합의하고 문서에 기준으로 남겼습니다. 화면에 보이는 문구도 공식 표기와 팀 가이드에 맞춰 정리합니다.',
  },
  {
    title: '겪은 문제를 팀의 기록으로 남깁니다.',
    body: '테스트만으로는 놓치기 쉬운 문제를 확인하는 절차를 팀 개발 문서에 만들었습니다. 직접 해결한 문제는 원인과 과정을 기술 블로그에 정리해 공유합니다.',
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
