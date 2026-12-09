import { ArrowDownOutlined, MailOutlined } from '@ant-design/icons'
import { Button } from 'antd'
import { EMAIL, NAME_EN, NAME_HANJA, NAME_KO } from '../data/profile'

/** 첫 화면. 장식 없이 큰 제목, 이름, 두 버튼만 둔다 */
export default function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="container-inner">
        <p className="hero-name" data-reveal>
          <span className="hero-name-ko">{NAME_KO}</span>
          <span className="hero-name-en">{NAME_EN}</span>
          <span className="hero-hanja">{NAME_HANJA}</span>
        </p>
        <h1 className="hero-title" id="hero-title" data-reveal>
          문제를 이해하고
          <br />
          <em>더 나은 구조</em>를 만듭니다
        </h1>
        <div className="hero-ctas" data-reveal>
          <Button className="hero-cta" type="primary" size="large" href="#projects" icon={<ArrowDownOutlined />} iconPlacement="end">
            프로젝트 보기
          </Button>
          <Button className="hero-cta" size="large" href={`mailto:${EMAIL}`} icon={<MailOutlined />}>
            이메일 보내기
          </Button>
        </div>
      </div>
    </section>
  )
}
