import type { ReactNode } from 'react'
import FlowDiagram from '../components/FlowDiagram'
import ImplDetail from '../components/ImplDetail'

/** 사례. 목차에 하나씩 오르고, 사례 제목과 도식, 접는 구현 상세를 둘 수 있다. id 는 목차와 주소의 해시로 쓴다 */
export type CasePart = { id: string; title: string; content: ReactNode }
export type CaseGroup = {
  key: string
  label: string
  tech: string[]
  /** 묶음 소개. 기술 목록 위에 둔다 */
  intro?: ReactNode
  parts: CasePart[]
}

/** AdOnChat 상세 페이지 본문 소개. 카드의 overview 보다 한 문장 더 쓴다 */
export const ADONCHAT_OVERVIEW = '광고 계정을 연동해 대량 광고 작업을 처리하고, 자연어로 광고 데이터를 조회하고 분석하는 B2B 광고 운영 솔루션입니다.'
/** 상세 페이지 머리의 담당 범위. 프론트엔드 역할은 Frontend 사례에서 보여 준다 */
export const ADONCHAT_SCOPE = '운영 알림과 장애 원인 추적, 로그인 인증 저장소, 데이터 정합성과 감사 이력 구조, Google Ads AI 조회와 승인 실행을 맡았습니다. 대량 광고 작업은 초기 설계와 구현, 광고 계정 단위 분산 락 구현을 담당했습니다.'

/**
 * AdOnChat 상세 페이지(src/pages/AdOnChatPage.tsx)의 사례. 묶음(Backend, Frontend, AI Agent)마다 기술과 사례를 둔다.
 * 사례마다 첫 문장에 무엇을 했는지 두고, 그 뒤에 원인과 조치, 검증 범위를 한 번씩만 쓴다.
 * 긴 근거만 접는 상세로 옮기고, 검증 범위의 핵심은 기본 본문에도 남긴다.
 * 페이지 왼쪽 목차는 사례 제목으로 만들어진다.
 */
export const ADONCHAT_GROUPS: CaseGroup[] = [
  {
    key: 'be',
    label: 'Backend',
    tech: ['Kotlin', 'Spring Boot', 'JPA', 'PostgreSQL', 'DynamoDB', 'AWS'],
    parts: [
      {
        id: 'be-ops',
        title: '운영 감시 보강과 메모리 장애 원인 추적',
        content: (
          <>
            <p className="pd-p">운영 알림의 사각지대를 보완하고, 새로 추가한 알림으로 Full GC를 감지해 원인을 추적했습니다.</p>
            <p className="pd-p">앱이 종료되거나 알림 발송이 멈추면 앱 내부 알림만으로는 장애를 알 수 없었습니다. 앱이 직접 보내는 알림과 별도로, CloudWatch와 EventBridge에서 정상 동작 신호의 중단과 메모리 부족에 따른 태스크 종료를 감시하도록 구성했습니다. 메모리 사용률만으로는 상태를 판단하기 어려워 GC 로그를 수집하고 Full GC 알림도 추가했습니다.</p>
            <p className="pd-p">알림을 추가한 다음 날 Full GC 알림이 발생해, 애플리케이션이 3.1초 정지한 GC 로그와 요청 추적을 대조했습니다. 같은 시간대 사용자 요청은 1초 안에 응답했고, 예약 작업이 계산 결과를 메모리 캐시에 보관한 상태에서 다음 결과를 읽으며 힙을 소진하고 있었습니다. 발생 시각과 메모리 증가 경과를 기능 담당 개발자에게 전달해 조치로 연결했습니다.</p>
            <p className="pd-p">결과 저장 구조를 바꾼 뒤, 다음 날 같은 예약 작업에서 Full GC가 0건인 것을 확인했습니다.</p>
            <ImplDetail fold label="감시 설정과 알림 정비">
              <li>정상 동작 신호가 들어오지 않는 상태를 정상으로 판정하면, 앱이 종료되는 순간 감시도 함께 멈춥니다. 그래서 신호 지표의 결측을 위반으로 판정하도록 설정했습니다.</li>
              <li>커넥션 장기 점유 탐지 로그와 코드 확인으로, 트랜잭션 안에서 외부 HTTP나 S3를 호출하던 경로를 찾아 호출을 트랜잭션 밖으로 분리했습니다.</li>
              <li>알람을 새로 만들 때 CloudWatch가 상태를 <code>INSUFFICIENT_DATA</code>에서 <code>OK</code>로 바꾸면서, 장애 없이 복구 알림이 발송됐습니다. 복구 알림은 <code>ALARM</code>에서 <code>OK</code>로 바뀔 때만 발송하도록 고쳤습니다.</li>
            </ImplDetail>
          </>
        ),
      },
      {
        id: 'be-session',
        title: '로그인 세션의 동시 갱신과 만료 처리',
        content: (
          <>
            <p className="pd-p">로그인 세션과 IP별 로그인 실패 카운터를 DynamoDB에 저장하고, 동시 요청과 만료 상태를 처리했습니다.</p>
            <p className="pd-p">같은 인증 데이터라도 세션 조회, 토큰 갱신, 실패 횟수 증가에 필요한 접근 방식은 달랐습니다. 인증 테이블 3종의 키와 조회 패턴을 설계하고, refresh 토큰 갱신에는 조건부 쓰기를 적용했습니다. 실패 횟수는 원자적으로 증가시키고 차단 상태를 관리했습니다.</p>
            <p className="pd-p">TTL로 삭제되기 전에도 만료된 세션이 조회될 수 있어, 읽을 때 만료 여부를 확인하도록 했습니다. 저장소 테스트는 mock 기반으로 작성했고, 실제 DynamoDB 엔진에서 검증하지는 않았습니다.</p>
            <ImplDetail fold label="조회와 갱신 방식, 검증">
              <li>세션은 조회 경로에 따라 <code>GetItem</code>과 GSI <code>Query</code>를 나눠 사용했습니다.</li>
              <li>로그인 세션 갱신에 쓰는 refresh 토큰과 광고 매체의 OAuth refresh token을 구분했습니다. 로그인 세션과 카운터처럼 만료되는 상태는 DynamoDB에, 광고 매체 인증정보와 계정 연결 정보는 PostgreSQL에 저장했습니다.</li>
              <li>맡은 범위는 저장소 구현과 키, 조회 패턴 설계입니다. 테이블을 만드는 Terraform 코드는 동료가 작성했습니다.</li>
              <li>인증 기능의 경계값 검증도 보완했습니다. 회원가입에서 발생한 500 오류를 문자열 길이 제한까지 추적해 고치고, 경계값 테스트 4건을 추가했습니다. 같은 유형의 누락을 반복하지 않도록 검증 규칙을 개발 규칙 문서(<code>CLAUDE.md</code>)에 남겼습니다.</li>
            </ImplDetail>
          </>
        ),
      },
      {
        id: 'be-data',
        title: '데이터 정합성과 감사 이력',
        content: (
          <>
            <h4 className="pp-case-sub">경쟁 상태를 DB 제약과 잠금으로 처리</h4>
            <p className="pd-p">사전 조회만으로 막기 어려운 동시 요청을 DB 제약과 잠금으로 처리했습니다.</p>
            <p className="pd-p">광고 매체 인증정보는 암호화할 때마다 암호문이 달라, 저장된 암호문만으로는 중복을 판별할 수 없었습니다. SHA-256 지문을 추가하고, 삭제되지 않은 행에만 적용되는 부분 유니크 인덱스를 두었습니다. 동시에 들어온 중복 등록은 DB 제약으로 처리하고, 삭제 후 재등록은 허용했습니다.</p>
            <p className="pd-p">운영자 권한 변경에서는 두 요청이 서로 상대를 남은 운영자로 확인한 뒤 둘 다 강등할 수 있었습니다. 활성 운영자 행에 비관적 잠금(<code>PESSIMISTIC_WRITE</code>)을 적용하고, 잠금 획득 후 남은 인원을 확인하도록 했습니다. 이 동시 강등 시나리오는 Testcontainers로 띄운 PostgreSQL에서 테스트 4건을 로컬로 실행해 확인했습니다.</p>
            <ImplDetail fold label="제약 조건과 잠금 상세">
              <li>저장 전 중복 조회는 사용자에게 오류를 안내하는 데 쓰고, 조회와 저장 사이의 경쟁 상태는 DB 유니크 제약으로 처리했습니다. 제약 위반을 중복 등록 오류로 바꾸는 처리는 mock 기반 테스트로 확인했습니다.</li>
              <li>여러 운영자 행을 잠글 때는 ID 순서로 접근해 교착 상태 위험을 줄였습니다. 잠금을 기다리는 동안 다른 강등 요청은 멈추므로 동시 처리량은 줄어듭니다.</li>
              <li>일괄 강등에서는 같은 작업의 강등 대상까지 빼고 남은 인원을 계산했습니다.</li>
            </ImplDetail>

            <h4 className="pp-case-sub">업무 변경과 감사 이력의 처리 분리</h4>
            <p className="pd-p">업무 변경과 감사 이벤트는 함께 저장하고, 감사 이력의 후속 처리는 분리했습니다.</p>
            <p className="pd-p">서비스마다 감사 기록 코드를 추가하면 빠뜨리는 경로가 생길 수 있어, <code>BaseEntity</code> 기반으로 변경 감지를 공통화했습니다. 감사 이력 저장까지 업무 트랜잭션에 넣으면 후속 처리 실패로 업무 변경도 롤백되고, 커밋 후 메모리의 이벤트만 처리하면 실패했을 때 재처리할 근거가 남지 않습니다.</p>
            <p className="pd-p"><strong>업무 변경과 Outbox 이벤트 저장을 같은 트랜잭션으로 묶고, 감사 이력 반영은 커밋 이후 별도 스케줄러가 맡도록 설계했습니다.</strong></p>
            <FlowDiagram
              label="같은 트랜잭션에서 처리하는 범위와 커밋 이후 따로 처리하는 범위"
              lanes={[
                {
                  label: '같은 트랜잭션',
                  steps: [
                    { actor: '업무 서비스', title: '업무 데이터 변경' },
                    { actor: '트랜잭션 동기화', title: 'Outbox 이벤트 저장', tone: 'key' },
                    { actor: '트랜잭션', title: '커밋', sub: 'Outbox 저장에 실패하면 업무 변경도 롤백' },
                  ],
                },
                {
                  label: '커밋 이후 별도 처리',
                  steps: [
                    { actor: '스케줄러', title: 'Outbox 조회' },
                    { actor: '스케줄러', title: '감사 이력 반영', sub: '실패해도 커밋된 업무 변경은 유지' },
                  ],
                  loop: { from: 1, to: 0, label: '실패하면 Outbox 이벤트로 재처리' },
                },
              ]}
            />
            <ImplDetail fold label="처리 순서 보완과 검증">
              <li>운영자가 회원의 역할을 변경하는 경로에서 감사 이벤트가 누락되는 문제를 발견했습니다. JPA의 <code>@PreUpdate</code>는 엔티티 값을 변경할 때가 아니라 flush 시점에 실행되는데, 일부 경로에서는 Outbox 저장 처리가 이벤트 생성보다 먼저 실행됐습니다. 커밋 전에 flush를 실행한 뒤 수집된 이벤트를 Outbox에 저장하도록 순서를 조정했습니다.</li>
              <li>H2의 PostgreSQL 호환 모드에서 통합 테스트로, 변경 뒤 추가 조회가 있는 경로와 없는 경로, 실제 회원 역할 변경 경로의 Outbox 적재와 변경 전후 값을 확인했습니다.</li>
            </ImplDetail>
          </>
        ),
      },
    ],
  },
  {
    key: 'fe',
    label: 'Frontend',
    tech: ['React', 'TypeScript', 'Vite', 'Ant Design', 'TanStack Query'],
    parts: [
      {
        id: 'fe-1',
        title: '채팅 진입과 입력 성능',
        content: (
          <>
            <ul className="pd-metrics">
              <li className="pd-metric">
                <span className="pd-metric-k">최신 메시지 표시</span>
                <em className="pd-metric-v">0.20초</em>
                <span className="pd-metric-was">기존 3.58초</span>
              </li>
              <li className="pd-metric">
                <span className="pd-metric-k">초기 API 응답 크기</span>
                <em className="pd-metric-v">44KB</em>
                <span className="pd-metric-was">기존 332KB</span>
              </li>
              <li className="pd-metric">
                <span className="pd-metric-k">타이핑 롱태스크</span>
                <em className="pd-metric-v">1회</em>
                <span className="pd-metric-was">기존 26회</span>
              </li>
            </ul>
            <dl className="pd-metric-notes">
              <div><dt>진입 지표</dt><dd>메시지가 200개 이상인 같은 채팅에서 브라우저 캐시를 끄고, 조회 요청부터 최신 메시지 첫 페인트까지 쟀습니다. 개선 후 값은 3회 측정의 중앙값입니다.</dd></div>
              <div><dt>타이핑 지표</dt><dd>이전 기록까지 모두 불러와 메시지가 200개 이상인 상태에서, CPU 4배 제한을 걸고 26글자를 입력했습니다.</dd></div>
            </dl>

            <p className="pd-p">메시지가 많은 채팅에 들어가면 최신 메시지가 늦게 보이던 문제를 줄였습니다. API 응답은 85ms였지만 최신 메시지가 보이기까지 시간이 걸려, 응답 이후의 브라우저 렌더링 과정을 분석했습니다.</p>

            <ol className="pd-steps">
              <li>
                <strong>1. 불필요한 반복 렌더링 제거</strong>
                <p>스크롤 애니메이션 중 상태가 바뀌면서 메시지 목록이 약 20회 다시 렌더링되고 있었습니다. 메시지 컴포넌트에 메모이제이션을 적용하고, 진입할 때 애니메이션 없이 최신 메시지로 이동하도록 바꿨습니다.</p>
              </li>
              <li>
                <strong>2. 초기 조회 범위 축소</strong>
                <p>최근 질문 20개와 답변을 먼저 불러오고, 위로 스크롤하면 이전 기록을 조회하는 커서 기반 페이지네이션을 적용했습니다. 질문과 답변이 페이지 사이에서 나뉘지 않도록 질문 수를 기준으로 조회했습니다.</p>
              </li>
              <li>
                <strong>3. 입력창과 메시지 목록의 레이아웃 계산 분리</strong>
                <p>입력창의 높이가 바뀔 때마다 메시지 목록까지 레이아웃을 다시 계산하고 있었습니다. 메시지 목록에 CSS containment를 적용해 계산 범위를 분리했습니다.</p>
              </li>
            </ol>

            <ImplDetail fold label="측정 및 구현 상세">
              <li>1단계는 <code>MessageBubble</code>에 <code>React.memo</code>를, 진입 이동에 <code>useLayoutEffect</code>를 썼고, 3단계는 목록 영역에 <code>contain: strict</code>를 적용했습니다.</li>
              <li>Chrome Performance와 Playwright로 진입, 입력, 스크롤 동작을 측정하고, 배포 후 같은 시나리오로 다시 확인했습니다.</li>
              <li>전체 기록을 불러온 상태에서도 스크롤 중 롱태스크가 관찰되지 않아, 가상 스크롤 도입보다 입력 시 레이아웃 계산을 줄이는 데 집중했습니다.</li>
              <li>단위 테스트를 통과해도 실제 브라우저에서만 드러나는 스크롤 결함이 있었습니다. 브라우저에서 동작을 확인해 고치고, 이 확인 절차를 개발 문서에 반영했습니다.</li>
            </ImplDetail>
          </>
        ),
      },
    ],
  },
  {
    key: 'ai',
    label: 'AI Agent',
    intro: (
      <p className="pd-p">Python AI 런타임과 Kotlin, Spring 백엔드에서 Google Ads 동적 조회와 승인 후 실행을 구현했습니다. 조회 명세 검증에 더해 대상 식별과 계산 도구 연결을 보완하고, 원본 데이터부터 최종 답변까지 대조해 오류가 생긴 단계를 확인했습니다.</p>
    ),
    tech: ['Python', 'Kotlin', 'Spring Boot', 'Amazon Bedrock AgentCore Runtime', 'Strands Agents', 'Google Ads API'],
    parts: [
      {
        id: 'ai-1',
        title: '동적 조회와 응답 검증',
        content: (
          <>
            <p className="pd-p">고정된 20종의 조회를, 카탈로그 기준으로 JSON 조회 명세를 검증한 뒤 GAQL을 생성하는 방식으로 바꿨습니다.</p>
            <p className="pd-p">조회 방식이 미리 정해져 있으면 요청이 달라질 때마다 조회 기능을 추가해야 했습니다. 모델은 조회 항목과 조건을 명세로 만들고, 코드는 그 명세를 검증하고 쿼리를 만드는 역할로 나눴습니다.</p>
            <FlowDiagram
              label="모델이 만든 조회 명세를 코드가 검증한 뒤 실행하는 순서"
              lanes={[
                {
                  label: '조회 명세 → 검증 → GAQL 생성 → 실행',
                  steps: [
                    { actor: '모델', title: 'JSON 조회 명세 작성', sub: '리소스, 항목, 조건, 정렬과 개수' },
                    { actor: '검증 계층', title: '검증', sub: '카탈로그와 허용 범위 확인', tone: 'key' },
                    { actor: '조회 도구', title: 'GAQL 생성', sub: '통과한 명세로만 생성' },
                    { actor: 'Google Ads API', title: '실행' },
                  ],
                  loop: { from: 1, to: 0, label: '통과하지 못하면 항목별 사유를 모델에 돌려줘 명세를 고치게 함' },
                },
              ]}
            />
            <p className="pd-p">조회 문법이 맞아도 대상을 잘못 고르면 답은 틀립니다. 결과가 정상적으로 0건인 캠페인을 다른 캠페인 조회로 바꾸던 오답을 도구 호출 기록으로 추적했습니다. 캠페인 이름이 정확히 일치하는지 먼저 확인하고, 비슷한 이름만 있으면 후보를 보여 줘 사용자가 고른 ID로 조회하도록 고쳤습니다.</p>
            <p className="pd-p">전부 또는 일부를 답할 수 있는 질문 17개를 골라 원본 데이터, 도구 호출 조건, 조회 결과, 최종 답변을 대조했습니다. 정상적인 0건과 등록되지 않은 이름을 구분해 다시 검증하고, 일부만 지원하는 질문에는 처리할 수 있는 범위를 정확히 안내하는지도 평가했습니다.</p>
            <ImplDetail fold label="조회 범위와 계산, 평가 근거">
              <li>카탈로그는 리소스 79개와 필드 4,878개로 구성했습니다. 카탈로그에 있는 항목이 모두 조회 지원 범위는 아니고, 지원 여부는 실제 조회 경로와 검증 규칙으로 구분했습니다.</li>
              <li>기존 계산 도구에 Google Ads 조회 결과를 연결했습니다. 개발 환경에서 예산 10% 감액표의 54개 행을 별도 스크립트로 검산해 계산 결과가 일치하는지 확인했습니다.</li>
              <li>평가에서는 테스트 시점의 원본 데이터로 비교 값을 다시 계산하고, 도구 호출 조건부터 최종 답변까지 대조해 대상 선택, 조회, 계산, 답변 중 어느 단계에서 오류가 생겼는지 추적했습니다.</li>
              <li>17개는 평가에 쓴 질문 수이고 서비스 전체의 정확도를 뜻하지 않습니다. 54개 행 검산도 개발 환경에서 이 계산 사례를 확인한 결과입니다.</li>
            </ImplDetail>
          </>
        ),
      },
      {
        id: 'ai-2',
        title: '승인한 요청 그대로 실행',
        content: (
          <>
            <p className="pd-p">사용자가 승인한 요청을 모델이 다시 생성하지 않고, 보관한 내용 그대로 실행하도록 구성했습니다.</p>
            <p className="pd-p">승인 후 실행 인자를 다시 만들면 사용자가 확인한 내용과 달라질 수 있었습니다. 검증한 요청을 ID와 함께 런타임에 보관하고, 백엔드는 사용자가 선택한 요청 ID만 전달하도록 했습니다. 실행 도구는 실행 인자를 받지 않고 해당 ID에 보관된 요청을 사용합니다.</p>
            <p className="pd-p">선택한 요청만 실행되는지와 보관한 요청이 한 번만 소비되는지를 테스트했습니다. 테스트한 범위는 런타임 내부 처리까지이고, Google Ads 쪽에서 작업이 정확히 한 번 반영되는지는 확인하지 않았습니다. 요청은 런타임 메모리에 보관하므로, 재시작으로 사라진 경우에는 실행하지 않고 만료를 안내합니다.</p>
          </>
        ),
      },
    ],
  },
]
