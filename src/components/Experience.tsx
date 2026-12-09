import { ExportOutlined } from '@ant-design/icons'
import { Timeline } from 'antd'
import { EXPERIENCE } from '../data/profile'

export default function Experience() {
  return (
    <section className="section" id="experience" aria-labelledby="exp-title">
      <div className="container-inner">
        <div className="section-head" data-reveal>
          <h2 className="section-title" id="exp-title">
            경험
          </h2>
        </div>
        <div data-reveal>
          <Timeline
            className="exp-timeline"
            items={EXPERIENCE.map((item) => ({
              key: item.period + item.role,
              className: item.period.includes('현재') ? 'is-now' : undefined,
              content: (
                <div className="tl-item">
                  <div className="tl-period">{item.period}</div>
                  <div className="tl-company">
                    {item.url ? (
                      <a className="tl-link" href={item.url} target="_blank" rel="noopener">
                        {item.company} <ExportOutlined className="tl-link-icon" aria-hidden="true" />
                      </a>
                    ) : (
                      item.company
                    )}
                  </div>
                  <div className="tl-role">{item.role}</div>
                </div>
              ),
            }))}
          />
        </div>
      </div>
    </section>
  )
}
