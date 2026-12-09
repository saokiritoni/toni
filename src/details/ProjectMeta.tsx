import { RoleChips } from '../components/Chips'
import { OTHER_PROJECTS, type ProjectKey } from '../data/projects'

/**
 * 상세 모달 머리 아래의 메타 줄. 역할은 목록 줄과 같은 칩(data 의 roles)으로, 기간과 구분, 규모는 칩 없이 보조 글자로 둔다.
 * 아래 Tech 블록의 기술 칩과 모양이 달라 서로 다른 정보로 읽힌다.
 */
export default function ProjectMeta({ projectKey, facts }: { projectKey: ProjectKey; facts: string[] }) {
  const roles = OTHER_PROJECTS.find((p) => p.key === projectKey)?.roles ?? []
  return (
    <div className="pd-meta">
      <RoleChips roles={roles} />
      <p className="pd-facts">
        {facts.map((f) => (
          <span key={f}>{f}</span>
        ))}
      </p>
    </div>
  )
}
