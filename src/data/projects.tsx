export type ProjectKey = 'nhnad' | 'ad-analytics' | 'gpu' | 'farm'

type ProjectBase = {
  key: ProjectKey
  /** 상세 모달 제목. 상세 내용 컴포넌트는 src/details/index.ts 에서 key 로 찾는다 */
  modalTitle: string
  /** 개발한 곳. 카드 제목 위에 작게 보여 준다 */
  org: string
}

/** 상단 가로형 카드 (AdOnChat). 왼쪽 패널에 제목(title)과 부제(catch)를 보여 준다 */
export type FeaturedProject = ProjectBase & {
  catch: string
  role: string
  period: string
  tech: string[]
  title: string
  overview: string
  /** 맡은 영역별 요약. 카드 미리보기와 상세 페이지 머리가 함께 읽는다. 영역(label)을 굵게 보여 준다 */
  points: { label: string; text: string }[]
}

/** AdOnChat 아래 "그 밖의 프로젝트" 목록의 한 줄 */
export type OtherProject = ProjectBase & {
  /** 프로젝트 색. 목록에서는 픽셀 아이콘에, 상세 모달에서는 머리 배경에 쓴다 */
  thumb: { tone: 'g1' | 'g2' | 'g3' }
  title: string
  /** 이 프로젝트를 눌러 볼 이유 한 줄. 제목과 기술 이름을 되풀이하지 않는다 */
  summary: string
  /** 맡은 역할. 상세 모달 머리의 역할 태그와 같게 둔다 */
  roles: string[]
  /** 목록 줄에 보이는 대표 기술. 상세 모달의 Tech 블록(src/details/TechBlock.tsx)은 이 목록 뒤에 moreStack 을 이어 보여 준다 */
  stack: string[]
  /** 상세 모달에만 더 보이는 기술 */
  moreStack?: string[]
}

export const FEATURED: FeaturedProject = {
  key: 'nhnad',
  modalTitle: 'AdOnChat',
  org: 'NHN AD',
  catch: 'AI Agent 기반 검색광고 운영 솔루션',
  role: 'AI, Backend, Frontend',
  period: '2026.05 – 현재',
  tech: ['Strands Agents', 'Bedrock AgentCore Runtime', 'Python', 'Kotlin', 'Spring Boot', 'PostgreSQL', 'React', 'TypeScript'],
  title: 'AdOnChat',
  overview: '채팅으로 질문하면 AI Agent가 광고 데이터를 조회하고 분석해 답하는 B2B 광고 운영 솔루션',
  points: [
    { label: 'AI', text: 'Google Ads Text-to-GAQL과 응답 품질 개선' },
    { label: 'Backend', text: '로그인 인증(DynamoDB), 감사 이력, 운영 알림' },
    { label: 'Frontend', text: '채팅, 광고 계정 연동, 어드민 화면' },
  ],
}

/** AdOnChat 이 보여 주지 못하는 면을 하나씩 맡는다. 도메인이 AdOnChat 과 겹치는 인턴 과제를 맨 뒤에 둔다 */
export const OTHER_PROJECTS: OtherProject[] = [
  {
    key: 'gpu',
    modalTitle: 'GPU 서버 관리 자동화 시스템',
    org: '동국대학교 GPU 서버실',
    thumb: { tone: 'g2' },
    title: '서버 관리 자동화 시스템',
    summary: 'Google Sheet와 SSH로 처리하던 GPU 서버 신청을 계정 생성부터 기한 만료 회수까지 자동화해, 1건 처리 시간을 약 30분에서 5분 이내로 단축',
    roles: ['Backend', 'DevOps'],
    stack: ['Spring Boot', 'Java', 'MySQL', 'Helm', 'GitHub Actions', 'Docker'],
    moreStack: ['Redis', 'Kubernetes'],
  },
  {
    key: 'farm',
    modalTitle: 'Farm System 동아리 홈페이지',
    org: '동국대학교 Farm System',
    thumb: { tone: 'g3' },
    title: 'Farm System 동아리 홈페이지',
    summary: '약 20명의 팀을 이끌고 인프라를 맡아, 170명 이상의 회원이 쓰는 서비스의 비정상 트래픽 차단과 암호화된 RDS 계정 이전을 처리',
    roles: ['Leader', 'DevOps'],
    stack: ['AWS EC2', 'ALB', 'WAF', 'RDS', 'KMS', 'Docker'],
  },
  {
    key: 'ad-analytics',
    modalTitle: 'AI 기반 광고 분석 서비스 / NHN AD 인턴 과제',
    org: 'NHN AD',
    thumb: { tone: 'g1' },
    title: '[인턴 과제] 자연어 광고 분석 서비스',
    summary: '데이터 수집부터 자연어 분석과 리포트까지 2주 만에 MVP로 완성',
    roles: ['Frontend', 'Backend', 'DevOps'],
    stack: ['AWS Bedrock', 'Athena', 'Glue', 'S3', 'Lambda', 'EventBridge'],
    moreStack: ['Spring Boot', 'Redis'],
  },
]

export const ALL_PROJECTS: ProjectBase[] = [FEATURED, ...OTHER_PROJECTS]
