import { Tag } from 'antd'
import { OTHER_PROJECTS, type ProjectKey } from '../data/projects'

/**
 * 상세 모달의 Tech 블록. 목록 줄의 대표 기술(stack) 뒤에 모달에만 보이는 기술(moreStack)을 이어 보여 준다.
 * 목록의 기술이 언제나 모달 기술의 앞부분이 되어, 두 곳이 어긋나지 않는다
 */
export default function TechBlock({ projectKey }: { projectKey: ProjectKey }) {
  const p = OTHER_PROJECTS.find((it) => it.key === projectKey)
  const stack = p ? [...p.stack, ...(p.moreStack ?? [])] : []
  return (
    <div className="pd-block">
      <h4>Tech</h4>
      <div className="pd-tech">
        {stack.map((t) => (
          <Tag key={t} variant="filled">{t}</Tag>
        ))}
      </div>
    </div>
  )
}
