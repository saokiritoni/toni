import { SKILL_GROUPS } from '../data/profile'
import { SECTION_PIXELS } from '../data/pixels'
import PixelArt from './PixelArt'
import { TechChips } from './Chips'

/** 분류마다 한 줄로 기술 칩만 보여 준다. 칩은 프로젝트 영역의 기술 칩과 같은 모양이다. 줄은 상자 없이 구분선으로만 나눈다 */
export default function Skills() {
  return (
    <section className="section" id="skills" aria-labelledby="skills-title">
      <div className="container-inner">
        <div className="section-head" data-reveal>
          <PixelArt pattern={SECTION_PIXELS.skills} cell={4} className="section-mark" />
          <h2 className="section-title" id="skills-title">
            Skills
          </h2>
        </div>
        <dl className="skills-rows" data-reveal>
          {SKILL_GROUPS.map((g) => (
            <div className="skills-row" key={g.title}>
              <dt>{g.title}</dt>
              <dd>
                <TechChips tech={g.items.map((s) => s.name)} />
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
