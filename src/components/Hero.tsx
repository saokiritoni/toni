import { ArrowDownOutlined, MailOutlined } from '@ant-design/icons'
import { Button } from 'antd'
import { EMAIL, NAME_KO } from '../data/profile'
import { scrollToElement } from '../lib/scroll'

/** 첫 화면. 장식 없이 인사 한 줄, 큰 제목, 두 버튼만 둔다 */
export default function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="container-inner">
        <p className="hero-name" data-reveal>
          안녕하세요, <strong>{NAME_KO}</strong>입니다
        </p>
        <h1 className="hero-title" id="hero-title" data-reveal>
          코드 너머
          <br />
          <em>프로덕트</em>를 함께 완성합니다
        </h1>
        <div className="hero-ctas" data-reveal>
          <Button className="hero-cta" type="primary" size="large" href="#projects"
            onClick={(e) => {
              const section = document.getElementById('projects')
              if (!section || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return
              e.preventDefault()
              window.history.replaceState(window.history.state, '', '#projects')
              scrollToElement(section)
            }}
            icon={<ArrowDownOutlined />} iconPlacement="end">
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
