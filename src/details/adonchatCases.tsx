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
export const ADONCHAT_SCOPE = '백엔드를 중심으로 채팅 화면 성능 개선과 AI Agent 기능까지 맡았습니다. 대량 광고 작업 배치를 처음 설계하고 구현했고, 광고 계정 단위 분산 락을 DynamoDB 조건부 쓰기와 fencing token으로 구현했습니다.'

/** 사례 끝의 한계 목록. 알고 받아들인 선택만 그 이유와 함께 적는다 */
function Limits({ items }: { items: ReactNode[] }) {
  return (
    <>
      <h4 className="pp-case-sub">한계</h4>
      <ul className="pp-limits">
        {items.map((item, i) => <li key={i}>{item}</li>)}
      </ul>
    </>
  )
}

/**
 * AdOnChat 상세 페이지(src/pages/AdOnChatPage.tsx)의 사례. 묶음(Backend, Frontend, AI Agent)마다 기술과 사례를 둔다.
 * 사례 첫 문단에서 어떤 시스템의 어떤 문제인지 짚고, 소제목마다 실패 장면, 원리, 조치 순서로 쓴다.
 * 알고 받아들인 한계는 본문에 흩지 않고 사례 끝 Limits 에 모은다.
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
        title: '앱 중단과 메모리 이상 감지',
        content: (
          <>
            <p className="pd-p">AdOnChat 백엔드 서버는 ECS에서 실행되고, 에러가 나면 앱이 직접 알림을 보냅니다. 그런데 앱이 멈추거나 메모리 부족으로 종료되면 알림을 보내는 코드도 함께 멈춥니다. 알림이 없는 상태가 정상인지 장애인지 구분할 수 없었기 때문에, 앱 바깥에서 확인할 수 있는 신호를 추가했습니다.</p>

            <h4 className="pp-case-sub">앱이 멈추면 끊기는 하트비트</h4>
            <p className="pd-p">앱이 정상일 때 주기적으로 신호를 보내게 하면, 신호가 끊긴 것 자체가 중단의 증거가 됩니다. 그래서 대량 광고 작업(여러 광고 변경을 한 번에 처리하는 배치)이 작업을 폴링할 때와, 모아 둔 에러 알림을 끝까지 보냈을 때 CloudWatch 커스텀 메트릭으로 하트비트를 보내게 했습니다.</p>

            <h4 className="pp-case-sub">사용률 임계치 대신 OOM 종료 이벤트</h4>
            <p className="pd-p">백엔드 서버가 메모리 부족으로 종료돼도 ECS가 바로 새 태스크를 띄우기 때문에, 어떤 알람도 울리지 않았습니다. 처음에는 메모리 사용률 임계치 알람을 검토했습니다. 하지만 백엔드 서버는 평소에도 사용률이 높아 알람이 매일 울릴 상황이었고, 매일 울리는 알람은 정말 위험한 순간을 알려 주지 못합니다. <strong>그래서 사용률 대신, 실제로 메모리 때문에 종료된 이벤트를 잡기로 했습니다.</strong> EventBridge 규칙으로 ECS 태스크 종료 이벤트 가운데 다음 두 경우만 알리게 했습니다.</p>
            <table className="pd-table">
              <thead>
                <tr><th scope="col">종료 원인</th><th scope="col">판정 기준</th></tr>
              </thead>
              <tbody>
                <tr><td>컨테이너 메모리 한도 초과</td><td>ECS가 남기는 종료 사유 <code>OutOfMemoryError</code></td></tr>
                <tr><td>JVM 힙 고갈</td><td><code>-XX:+ExitOnOutOfMemoryError</code> 옵션으로 종료할 때의 exit code 3</td></tr>
              </tbody>
            </table>

            <h4 className="pp-case-sub">GC 로그로 Full GC 감지</h4>
            <p className="pd-p">종료 이벤트는 이미 죽은 뒤에야 옵니다. 종료까지 가지 않은 메모리 압박은 보이지 않았고, Full GC가 일어나는지 볼 수단도 없었습니다. 그래서 GC 로그를 수집하고, CloudWatch 메트릭 필터로 Full GC 건수를 세어 알람을 걸었습니다. 이 알람은 추가한 다음 날 백엔드 서버가 Full GC로 3.1초 멈춘 것을 처음 잡아냈고, 수집해 둔 GC 로그는 원인이 된 예약 작업(결과를 미리 계산해 두는 정기 작업)을 찾는 근거가 됐습니다.</p>

            <Limits
              items={[
                'exit code 137로 끝난 종료는 알리지 않습니다. 배포 중 stop timeout을 넘겨 SIGKILL로 종료된 경우도 같은 코드를 남겨, 메모리 문제와 구분할 수 없기 때문입니다.',
                '하트비트는 앱이 멈췄다는 사실만 알려 주고, 왜 멈췄는지는 로그로 따로 확인해야 합니다.',
              ]}
            />
          </>
        ),
      },
      {
        id: 'be-session',
        title: '로그인 세션의 동시 갱신과 만료 처리',
        content: (
          <>
            <p className="pd-p">로그인 세션과 로그인 실패 카운터처럼 시간이 지나면 만료되는 인증 데이터는 DynamoDB에, 광고 매체 인증정보처럼 오래 보관하는 데이터는 PostgreSQL에 저장했습니다. DynamoDB에는 행 잠금이 없어서, 같은 세션을 동시에 바꾸는 요청과 만료된 데이터를 다루는 방식을 직접 정해야 했습니다.</p>

            <h4 className="pp-case-sub">조건부 쓰기로 막은 refresh 토큰 동시 갱신</h4>
            <p className="pd-p">refresh 토큰은 쓸 때마다 새 토큰으로 바뀌고, 이미 바뀐 토큰이 다시 오면 탈취로 보고 세션을 폐기합니다. 그런데 같은 토큰으로 갱신 요청 두 개가 동시에 들어오면, 저장된 값을 확인하고 바꾸는 사이에 두 요청이 모두 확인을 통과했습니다. 둘 다 새 토큰을 받고, 다음 요청에서 한쪽이 이미 바뀐 토큰을 보내 정상 사용자의 세션이 폐기될 수 있었습니다.</p>
            <p className="pd-p">확인과 변경이 따로 실행되는 것이 원인이므로, 두 동작을 DynamoDB의 쓰기 한 번으로 합쳤습니다. <strong>저장된 토큰 ID(jti)가 요청 토큰의 jti와 같을 때만 새 jti로 바꾸는 조건부 쓰기를 써서, 동시에 온 요청 가운데 하나만 갱신에 성공하게 했습니다.</strong> 늦게 도착한 요청은 조건에서 실패하고 세션 만료로 응답합니다. 이 경우는 토큰 재사용이 아니라 동시 갱신 경합이므로 세션을 지우거나 감사 이력을 남기지 않습니다.</p>

            <h4 className="pp-case-sub">읽어서 판정한 뒤 늘리는 실패 카운터</h4>
            <p className="pd-p">같은 IP가 60초 안에 로그인을 5번 실패하면 10분 동안 막습니다. 카운터 값을 읽어 차단 여부를 판정한 뒤, DynamoDB의 원자적 증가(<code>ADD</code>)로 실패 횟수를 늘리게 했습니다.</p>

            <h4 className="pp-case-sub">TTL 삭제와 만료 판정의 분리</h4>
            <p className="pd-p">DynamoDB의 TTL 삭제는 만료 시각에 바로 일어나지 않아, 삭제되기 전의 만료된 세션이 조회될 수 있습니다. 그래서 삭제는 TTL에 맡기고, 만료 여부는 읽을 때 만료 시각을 직접 비교해 판정하도록 나눴습니다.</p>

            <Limits
              items={[
                '이전 토큰을 잠시 받아 주는 유예 구간은 두지 않았습니다. 그래서 동시에 갱신한 요청 가운데 늦은 쪽은 세션 만료 응답을 받습니다. 유예 구간 동안 이전 토큰이 유효하면 그만큼 탈취 탐지가 느슨해지기 때문에 이 방식을 택했습니다.',
                '실패 카운터는 판정과 증가가 분리되어 있어 동시 요청에서 횟수가 조금 어긋날 수 있습니다. 목적이 무차별 대입 공격의 완화라서, 완벽한 분산 정합보다 단순한 구조를 택했습니다.',
              ]}
            />
          </>
        ),
      },
      {
        id: 'be-data',
        title: '데이터 정합성과 감사 이력',
        content: (
          <>
            <p className="pd-p">중복 확인이나 남은 인원 확인을 애플리케이션에서 먼저 조회하는 방식은, 조회와 저장 사이에 다른 요청이 끼어들면 둘 다 통과합니다. 이런 동시 요청은 DB 제약과 잠금으로 막고, 업무 변경과 감사 이력은 실패했을 때의 동작을 기준으로 트랜잭션 경계를 나눴습니다.</p>

            <h4 className="pp-case-sub">암호문 대신 지문으로 판정한 중복 등록</h4>
            <p className="pd-p">광고 매체 인증정보는 같은 값도 암호화할 때마다 암호문이 달라서, 저장된 암호문으로는 중복을 판별할 수 없었습니다. 저장 전에 중복을 조회해도 동시에 들어온 두 요청은 모두 조회를 통과합니다.</p>
            <p className="pd-p">그래서 판정을 저장 시점의 DB에 맡겼습니다. 인증정보의 SHA-256 지문을 함께 저장하고, 삭제되지 않은 행에만 적용되는 부분 유니크 인덱스를 두었습니다. 동시에 들어온 중복 등록은 DB 제약이 막고, 삭제한 뒤 다시 등록하는 것은 허용됩니다. 사전 조회는 사용자에게 중복을 안내하는 용도로만 남겼습니다.</p>

            <h4 className="pp-case-sub">잠금을 획득한 뒤 다시 세는 운영자 수</h4>
            <p className="pd-p">운영자는 최소 한 명 남아 있어야 합니다. 그런데 운영자 A와 B가 동시에 서로를 강등하면, 두 요청 모두 "다른 운영자가 한 명 남는다"는 검사를 통과해 운영자가 0명이 될 수 있었습니다.</p>
            <p className="pd-p">그래서 활성 운영자 행 전체에 비관적 잠금(<code>PESSIMISTIC_WRITE</code>)을 걸어 강등 요청을 한 번에 하나씩 처리하고, 잠금을 획득한 뒤에 남은 인원을 다시 세도록 했습니다. 마지막 운영자를 바꾸려는 요청은 충돌 오류로 거부합니다. 잠금은 ID 순서로 획득해 교착 상태를 막았고, 일괄 강등에서는 같은 작업의 강등 대상까지 빼고 남은 인원을 계산했습니다. 이 동시 강등 시나리오는 Testcontainers로 띄운 PostgreSQL에서 로컬로 테스트해 확인했습니다.</p>

            <h4 className="pp-case-sub">업무 변경과 감사 이력의 트랜잭션 경계</h4>
            <p className="pd-p">감사 이력은 누가 어떤 데이터를 무엇에서 무엇으로 바꿨는지 남기는 기록입니다. 서비스마다 기록 코드를 넣으면 빠뜨리는 경로가 생길 수 있어, 엔티티 공통 상위 클래스(<code>BaseEntity</code>)의 JPA 콜백에서 감사 이벤트를 만들도록 공통화했습니다. 남은 문제는 이 이벤트를 언제 저장하느냐였습니다.</p>
            <p className="pd-p">감사 이력 저장까지 업무 트랜잭션에 넣으면, 감사 이력 처리가 실패할 때 정상적인 업무 변경까지 롤백됩니다. 반대로 커밋한 뒤 메모리에 있는 이벤트만 처리하면, 처리에 실패했을 때 다시 처리할 근거가 남지 않습니다. <strong>그래서 업무 변경과 Outbox 이벤트 저장은 같은 트랜잭션으로 묶고, 감사 이력 반영은 커밋 이후 스케줄러가 맡도록 설계했습니다.</strong> Outbox는 후속 처리할 이벤트를 저장해 두는 테이블입니다.</p>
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

            <Limits
              items={[
                '운영자 강등은 활성 운영자 전체를 잠그므로 동시에 들어온 강등 요청은 차례로 처리됩니다. 운영자 수가 적어 전체 행을 잠가도 비용이 크지 않아 이 방식을 택했습니다.',
                '감사 이력은 커밋 이후 스케줄러가 반영하므로, 업무 변경 직후에는 아직 조회되지 않을 수 있습니다.',
              ]}
            />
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
            <p className="pd-p">메시지가 많은 채팅에 들어가면 최신 메시지가 3.58초 뒤에야 보였습니다. API는 85ms 만에 응답했으니, 느린 것은 서버가 아니라 응답을 받은 뒤의 브라우저였습니다. 그래서 Chrome Performance로 응답 이후의 렌더링 과정을 나눠 보고, 원인을 하나씩 줄였습니다.</p>

            <ol className="pd-steps">
              <li>
                <strong>1. 같은 목록을 20번 다시 그리던 진입 스크롤</strong>
                <p>진입하면 smooth 스크롤이 바닥까지 내려가는 동안, IntersectionObserver와 스크롤 리스너가 채팅 영역 컴포넌트의 상태를 계속 바꿨습니다. React는 부모의 상태가 바뀌면 자식도 다시 렌더링하므로, 메시지 말풍선 전체가 그때마다 다시 그려졌습니다. 진입 시간 가운데 2.3초가 같은 목록을 20번 다시 그리는 데 쓰였습니다.</p>
                <p>IntersectionObserver에 throttle을 거는 방법도 검토했지만, 횟수만 줄고 한 번 그리는 비용은 그대로였습니다. 그래서 말풍선 컴포넌트(<code>MessageBubble</code>)를 <code>React.memo</code>로 감싸 상태가 바뀌어도 다시 그리지 않게 하고, 처음 진입할 때는 <code>useLayoutEffect</code>에서 화면을 그리기 전에 바로 바닥으로 옮겨 스크롤 애니메이션을 없앴습니다.</p>
              </li>
              <li>
                <strong>2. 대화 기록 전체 대신 최근 질문 20개부터</strong>
                <p>처음 진입할 때 대화 기록 전체를 한 번에 받아 그리느라, 첫 렌더 동안 화면이 511ms 멈췄습니다. 화면에 먼저 필요한 것은 최신 메시지뿐이므로, 최근 질문 20개와 답변을 먼저 불러오고 위로 스크롤하면 이전 기록을 조회하는 커서 기반 페이지네이션을 적용했습니다. 메시지 수가 아니라 질문 수로 잘라, 질문과 답변이 페이지 사이에서 나뉘지 않게 했습니다.</p>
              </li>
              <li>
                <strong>3. 입력창과 메시지 목록의 레이아웃 계산 분리</strong>
                <p>입력하면서 입력창 높이가 바뀔 때마다, 브라우저가 메시지 목록의 레이아웃까지 다시 계산했습니다. 처음에는 가상 스크롤을 검토했지만, 전체 기록을 불러온 상태에서도 스크롤 중에는 롱태스크가 보이지 않았습니다. 목록의 길이가 아니라 입력할 때의 레이아웃 계산이 문제였습니다. 그래서 메시지 목록에 <code>contain: strict</code>를 적용해 목록 안의 레이아웃 계산을 입력창과 분리했습니다.</p>
              </li>
            </ol>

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
          </>
        ),
      },
    ],
  },
  {
    key: 'ai',
    label: 'AI Agent',
    intro: (
      <p className="pd-p">사용자가 자연어로 질문하면 AI Agent가 Google Ads 데이터를 조회해 답하고, 광고 변경은 사용자의 승인을 받은 뒤 실행합니다. 이 동적 조회와 승인 후 실행을 Python AI 런타임과 Kotlin, Spring 백엔드에서 구현했습니다.</p>
    ),
    tech: ['Python', 'Kotlin', 'Spring Boot', 'Amazon Bedrock AgentCore Runtime', 'Strands Agents', 'Google Ads API'],
    parts: [
      {
        id: 'ai-1',
        title: '동적 조회와 응답 검증',
        content: (
          <>
            <p className="pd-p">처음에는 미리 만들어 둔 20종의 조회만 쓸 수 있어서, 질문이 조금만 달라져도 조회 기능을 새로 추가해야 했습니다. 이 고정 조회를, 모델이 조회 명세를 쓰고 코드가 검증한 뒤 Google Ads 쿼리(GAQL)를 생성하는 방식으로 바꿨습니다.</p>

            <h4 className="pp-case-sub">명세는 모델이, 검증과 쿼리 생성은 코드가</h4>
            <p className="pd-p">모델에게 GAQL을 직접 쓰게 하면, 모델이 낸 값이 쿼리의 문장 구조까지 바꿀 수 있고 GAQL에는 이를 막는 장치가 없습니다. 없는 필드를 고르면 실행해 봐야 오류로 드러나, 그 오류가 사용자에게 그대로 갑니다.</p>
            <p className="pd-p"><strong>그래서 처음부터 모델은 무엇을 조회할지만 정하고, 쿼리는 코드가 만들도록 역할을 나눴습니다.</strong> 모델은 조회할 리소스, 항목, 조건, 정렬과 개수를 JSON 명세로 작성하고, 코드가 리소스와 필드 카탈로그, 연산자 허용 목록으로 명세를 검증한 뒤 GAQL을 만듭니다. 같은 명세는 언제나 같은 쿼리가 되므로, 틀린 답이 나왔을 때 명세와 검증 중 어디를 고칠지 분명해집니다.</p>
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

            <h4 className="pp-case-sub">지시문 대신 판정 근거를 돌려준 0건 조회</h4>
            <p className="pd-p">특정 캠페인에서 완전일치이면서 입찰가가 1,000원 이하인 키워드를 묻는 질문이 있었습니다. 그 캠페인의 키워드는 모두 확장검색이라 0건이 정답이었습니다. 그런데 도구 안내가 결과가 0건이면 캠페인 이름 조건을 부분 일치로 넓히라고 하고 있었고, 넓힌 조회는 이름이 비슷한 다른 캠페인 3개의 9,753행을 가져와 답했습니다.</p>
            <p className="pd-p">모델이 지시를 어긴 것이 아니라, 정상적인 0건인지 판단할 근거를 받지 못한 것이 문제였습니다. 그래서 지시문에 넓히지 말라는 문장을 더하는 대신, 0건이면 도구가 캠페인 이름만으로 한 번 더 세어 그 결과를 돌려주게 했습니다. 캠페인이 있는데 0건이면 정상적인 0건입니다. 이후에는 이름이 정확히 일치하지 않으면 도구가 후보를 찾아 돌려주고, 모델은 사용자에게 어느 캠페인인지 묻도록 바꿨습니다.</p>

            <h4 className="pp-case-sub">원본 데이터부터 답변까지 단계별 대조</h4>
            <p className="pd-p">최종 답변만 보면 틀렸다는 것은 알아도 어디서 틀렸는지는 알 수 없습니다. 그래서 기획에서 만든 응답 품질 테스트 질문 가운데 광고 설정과 구조 데이터로 답할 수 있는 17개를 골라, 질문마다 테스트 시점의 원본 데이터로 비교 값을 다시 계산하고 도구 호출 조건, 조회 결과, 최종 답변을 차례로 대조했습니다. 일부만 지원하는 질문은 처리할 수 있는 범위를 정확히 안내하면 통과로 봤고, 실패한 질문은 오류가 생긴 단계를 찾아 고쳤습니다.</p>
          </>
        ),
      },
      {
        id: 'ai-2',
        title: '승인한 요청 그대로 실행',
        content: (
          <>
            <p className="pd-p">광고 변경은 사용자가 내용을 확인하고 승인한 뒤에 실행합니다. 그런데 승인한 뒤 모델이 실행 인자를 다시 만들면, 모델은 같은 요청에도 같은 인자를 낸다는 보장이 없어서 사용자가 확인한 내용과 실제 실행이 달라질 수 있었습니다.</p>
            <p className="pd-p"><strong>그래서 승인 이후에는 모델이 실행 인자를 만들지 않게 했습니다.</strong> 검증을 마친 요청을 ID와 함께 런타임에 보관하고, 백엔드는 사용자가 선택한 요청의 ID만 전달합니다. 실행 도구는 실행 인자를 받지 않고, 그 ID에 보관된 요청을 그대로 실행합니다. 선택한 요청만 실행되는지와 보관한 요청이 한 번만 소비되는지는 테스트로 확인했습니다.</p>

            <Limits
              items={[
                '요청은 런타임 메모리에 보관하므로, 런타임이 재시작되면 보관한 요청이 사라집니다. 사라진 요청은 실행하지 않고 만료됐다고 안내합니다.',
              ]}
            />
          </>
        ),
      },
    ],
  },
]
