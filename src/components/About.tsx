import PixelArt from './PixelArt'
import { ABOUT_PIXELS, SECTION_PIXELS } from '../data/pixels'

const ABOUT_ITEMS = [
  {
    title: '지켜야 할 데이터 상태부터 정합니다.',
    body: '동시 요청이나 후속 처리 실패에서도 유지해야 하는 상태를 먼저 정하고, DB 제약과 잠금, 트랜잭션 경계로 구현합니다.',
  },
  {
    title: '확인한 내용을 다음 작업에 남깁니다.',
    body: '실제 브라우저에서만 드러난 결함처럼 테스트가 놓친 문제는 확인 절차로 개발 문서에 남겨, 같은 유형의 문제를 다시 놓치지 않게 합니다.',
  },
  {
    title: '필요한 영역까지 직접 다룹니다.',
    body: '백엔드를 중심으로 화면과 인프라까지 다루며, 기능 구현과 운영에서 생긴 문제를 해결해 왔습니다.',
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
