/**
 * 사이트 전체의 칩 체계. 모양 하나가 정보 종류 하나를 뜻한다.
 * - 역할: 채운 알약(RoleChips). 역할 하나에 칩 하나
 * - 기술: 테두리만 있는 각진 고정폭 글자 칩(TechChips)
 * - 기간, 구분, 규모 같은 사실은 칩으로 만들지 않고 보조 글자로 둔다
 * 첫 화면(Projects)과 상세 모달, 상세 페이지가 함께 쓴다.
 */
export function RoleChips({ roles, className = '' }: { roles: string[]; className?: string }) {
  return (
    <ul className={`chips ${className}`.trim()} aria-label="역할">
      {roles.map((r) => (
        <li key={r} className="chip-role">
          {r}
        </li>
      ))}
    </ul>
  )
}

export function TechChips({ tech, className = '' }: { tech: string[]; className?: string }) {
  return (
    <ul className={`chips ${className}`.trim()} aria-label="기술 스택">
      {tech.map((t) => (
        <li key={t} className="chip-tech">
          {t}
        </li>
      ))}
    </ul>
  )
}
