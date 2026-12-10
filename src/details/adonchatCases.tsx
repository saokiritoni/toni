import type { ReactNode } from 'react'
import FlowDiagram from '../components/FlowDiagram'
import ChatSketch from './ChatSketch'
import ThreadDiagram from '../components/ThreadDiagram'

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

/** 개선 전후 지표. 전후 값을 한 줄에 두고, 두 값의 비율대로 막대를 그린다 */
type Metric = { label: string; before: number; after: number; unit: string }
function Metrics({ items }: { items: Metric[] }) {
  return (
    <ul className="pp-metrics">
      {items.map((m) => (
        <li key={m.label} className="pp-metric">
          <span className="pp-metric-k">{m.label}</span>
          <p className="pp-metric-v">
            <span className="was">{m.before}{m.unit}</span>
            <span className="arrow" aria-hidden="true">→</span>
            <span className="visually-hidden">에서</span>
            <em>{m.after}{m.unit}</em>
            <span className="visually-hidden">로 줄었습니다</span>
          </p>
          <span className="pp-bars" aria-hidden="true">
            <span className="bar was" style={{ width: '100%' }} />
            <span className="bar now" style={{ width: `${Math.max((m.after / m.before) * 100, 2)}%` }} />
          </span>
        </li>
      ))}
    </ul>
  )
}

/** 트러블슈팅 형태의 소제목 본문. 문제, 원인, 해결을 라벨과 함께 차례로 둔다 */
function Trouble({ problem, cause, fix }: { problem: ReactNode; cause: ReactNode; fix: ReactNode }) {
  const rows: [string, ReactNode][] = [['문제', problem], ['원인', cause], ['해결', fix]]
  return (
    <dl className="pp-ts">
      {rows.map(([label, body]) => (
        <div key={label} className="pp-ts-row">
          <dt>{label}</dt>
          <dd>{body}</dd>
        </div>
      ))}
    </dl>
  )
}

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
 * AdOnChat 상세 페이지(src/pages/AdOnChatPage.tsx)의 사례. 묶음(AI Agent, Backend, Frontend)마다 기술과 사례를 둔다.
 * 사례 첫 문단에서 어떤 시스템의 어떤 문제인지 짚고, 소제목마다 실패 장면, 원리, 조치 순서로 쓴다.
 * 알고 받아들인 한계는 본문에 흩지 않고 사례 끝 Limits 에 모은다.
 * 페이지 왼쪽 목차는 사례 제목으로 만들어진다.
 */
/**
 * 페이지 머리의 AI 요약. 사례마다 한 일과 그 이유를 한 줄로 줄인다(2026-12-09 사용자 요청).
 * 본문 사례를 고치면 이 요약도 함께 고친다. 본문에 없는 사실이나 본문보다 큰 주장을 넣지 않는다
 */
export const ADONCHAT_SUMMARY: { label: string; target: string; text: string }[] = [
  { label: 'AI Agent', target: 'ai-1', text: '질문이 답변이 되기까지를 쿼리 생성, 결과 해석, 승인 뒤 실행으로 나눠 단계마다 LLM에 맡기면 흔들리는 부분을 코드로 옮겼습니다. 쿼리는 LLM이 쓴 조회 스펙으로 코드가 만들고, 0건 결과에도 조회 범위는 LLM에 맡기지 않고, 승인한 요청은 ID로만 실행합니다.' },
  { label: '운영 알림', target: 'be-ops', text: '앱이 멈추면 알림도 함께 멈추는 구조였습니다. 작업이 끝날 때마다 하트비트를 보내게 하고, 메모리 부족 종료 이벤트와 Full GC를 알람으로 잡았습니다.' },
  { label: '로그인 세션', target: 'be-session', text: '관리할 서버와 고정 비용을 줄이려 DynamoDB를 골랐습니다. 동시 갱신은 조건부 쓰기로 하나만 성공하게 하고, TTL 삭제 지연은 읽을 때 차단 종료 시각을 비교해 막았습니다.' },
  { label: '데이터 정합성', target: 'be-data', text: '중복 등록은 DB 제약에 맡기고, 마지막 운영자 강등은 락을 건 뒤 인원을 다시 세게 했습니다. 감사 이력은 업무 변경과 같은 트랜잭션에 Outbox로 저장하고 커밋 뒤에 반영합니다.' },
  { label: '채팅 화면', target: 'fe-1', text: '같은 목록을 20번 다시 그리던 렌더링과 한 번에 받던 전체 기록을 줄여, 최신 메시지가 보이기까지 약 3.6초 걸리던 진입을 약 0.2초로 줄였습니다.' },
]

export const ADONCHAT_GROUPS: CaseGroup[] = [
  {
    key: 'ai',
    label: 'AI Agent',
    intro: (
      <p className="pd-p">AI Agent 파트에서는 사용자가 채팅에서 자연어로 질문해 광고 성과를 분석하고 리포트를 생성하는 흐름을 구현했습니다.</p>
    ),
    tech: ['Bedrock AgentCore Runtime', 'Strands Agents', 'Python', 'Spring Boot', 'Kotlin'],
    parts: [
      {
        id: 'ai-1',
        title: 'Text-to-GAQL에서 LLM 오답을 코드로 막기',
        content: (
          <>
            <p className="pd-p">AI Agent가 사용자의 질문에 답하려면 질문에 맞는 Google Ads 데이터를 조회할 수 있어야 합니다. 처음에는 개발자가 미리 만들어 둔 조회만 쓸 수 있어서, 준비된 조회에 맞지 않는 질문이 오면 조회 기능을 새로 추가해야 했습니다. 당시 쓸 수 있는 조회는 20종이었고, 질문의 조건이나 항목이 조금만 달라져도 새 조회가 필요했습니다. 그래서 고정 조회를 Text-to-GAQL 방식으로 전환했습니다. 이는 자연어 질문을 받을 때마다 그에 맞는 Google Ads 쿼리(GAQL)를 만드는 방식입니다.</p>
            <p className="pd-p">다만 LLM이 만든 결과는 그대로 믿을 수 없습니다. 그래서 질문이 답변이 되어 사용자에게 가기까지를 쿼리 생성, 결과 해석, 승인 뒤 실행의 세 단계로 나누고, 단계마다 LLM에 맡기면 결과가 흔들리는 부분을 찾아 코드로 옮겼습니다.</p>

            <h4 className="pp-case-sub">LLM이 만든 쿼리는 믿을 수 있을까?</h4>
            <p className="pd-p">LLM이 GAQL을 직접 작성하면 어떤 리소스를 어떤 조건으로 조회할지 코드로 통제할 수 없습니다. GAQL은 SQL과 달리 바인드 파라미터가 없어 값을 쿼리 문자열에 그대로 이어 붙입니다. 이 구조에서는 따옴표가 든 정상적인 캠페인 이름도 쿼리 문법을 깨뜨려 오류를 내고, 의도적으로 조작한 입력은 조건 자체를 바꿔 질문과 다른 범위를 조회하게 만듭니다. 흔히 생기는 오류이면서, 입력으로 쿼리 조건을 바꿀 수 있는 인젝션 문제이기도 합니다. LLM이 질문에서 캠페인 이름을 뽑아 조건 자리(<code>WHERE campaign.name = '…'</code>, 여러 개면 <code>IN ('…', '…')</code>)에 넣는 경우로 보면 아래와 같습니다.</p>
            <ol className="pp-num pp-examples">
              <li>
                <span className="pp-ex-name">정상적인 경우</span>
                "iphone 캠페인 클릭 수 알려줘"라는 질문에서 <code>iphone</code>을 넣으면 iphone 캠페인 하나만 조회합니다.
                <pre className="pp-code">{`WHERE campaign.name = 'iphone'`}</pre>
              </li>
              <li>
                <span className="pp-ex-name">이름에 작은따옴표가 들어 있는 경우</span>
                실제 계정에는 Kid's Day 같은 캠페인 이름이 흔합니다.
                <pre className="pp-code">{`WHERE campaign.name = 'Kid's Day'`}</pre>
                GAQL은 <code>'Kid'</code>까지를 값으로 읽고 남은 <code>s Day'</code>를 해석하지 못해 문법 오류를 냅니다. 사용자는 정상적인 질문을 하고도 오류를 받습니다.
              </li>
              <li>
                <span className="pp-ex-name">값이 조건을 바꾸는 경우</span>
                "ipad, iphone 캠페인 클릭 수 알려줘"처럼 캠페인 두 개를 묻는 질문은 <code>IN</code> 목록으로 조회합니다. 이때 두 번째 이름 자리에 의도적으로 <code>iphone', 'galaxy</code>를 넣으면, LLM은 이 문자열을 이름 하나로 보고 그대로 넣습니다.
                <pre className="pp-code">{`WHERE campaign.name IN ('ipad', 'iphone', 'galaxy')`}</pre>
                이름 두 개를 물었는데 목록 항목은 세 개가 됐습니다. 그 결과 질문과 다른 캠페인의 데이터까지 답에 섞여 나옵니다.
              </li>
            </ol>
            <p className="pd-p">가장 간단한 해결은 값을 넣기 전에 값 안의 <code>'</code>를 <code>\'</code>로 이스케이프하는 것입니다. 그러면 값에 무엇이 들어 있든 문자열을 끝내지 못하고 글자로만 남습니다.</p>
            <pre className="pp-code">{`2번: WHERE campaign.name = 'Kid\\'s Day'
3번: WHERE campaign.name IN ('ipad', 'iphone\\', \\'galaxy')`}</pre>
            <p className="pd-p">2번은 이름 그대로 조회되고, 3번은 두 번째 값 전체가 이름 하나로 남아 목록 항목이 두 개를 넘지 않습니다. 그런데 LLM이 GAQL 문자열을 통째로 쓰면 이 처리를 할 수 없습니다. 3번 쿼리를 받은 코드는 <code>'iphone', 'galaxy'</code>가 사용자가 입력한 이름 하나인지, LLM이 쓴 항목 두 개인지 구분할 수 없습니다. 이스케이프하려면 값이 어디서 시작하고 끝나는지부터 알아야 합니다.</p>
            <p className="pd-p">LLM이 GAQL을 쓰게 두고 막는 방법도 있습니다. 지시문에 위험한 쿼리를 만들지 말라고 적을 수 있지만, 지시문은 입력 문장에 따라 우회될 수 있습니다. 따옴표가 든 입력을 거부하는 식으로 위험한 패턴을 막을 수도 있지만, 막을 패턴을 빠뜨리기 쉽고 Kid's Day 같은 정상적인 이름까지 조회할 수 없게 됩니다.</p>
            <p className="pd-p"><strong>그래서 처음부터 LLM은 무엇을 조회할지만 정하고 쿼리는 코드가 만들도록 역할을 나눴습니다.</strong> LLM은 조회할 리소스, 항목, 조건, 정렬과 개수를 JSON 스펙으로 작성합니다. 코드는 리소스, 필드, 연산자가 카탈로그와 허용 목록에 있을 때만 통과시키고, 값은 이스케이프해 GAQL을 만듭니다. 같은 스펙은 언제나 같은 쿼리가 되므로 틀린 답이 나왔을 때 스펙과 검증 중 어디를 고칠지 분명해집니다.</p>
            <FlowDiagram
              label="LLM이 만든 조회 스펙을 코드가 검증한 뒤 실행하는 순서"
              lanes={[
                {
                  label: '조회 스펙 → 검증 → GAQL 생성 → 실행',
                  steps: [
                    { actor: 'LLM', title: 'JSON 조회 스펙 작성', sub: '리소스, 항목, 조건, 정렬과 개수' },
                    { actor: '검증 계층', title: '스펙 검증', sub: '카탈로그와 허용 범위 확인', tone: 'key' },
                    { actor: '조회 도구', title: 'GAQL 생성', sub: '통과한 스펙으로만 생성' },
                    { actor: 'Google Ads API', title: '쿼리 실행' },
                  ],
                  loop: { from: 1, to: 0, label: '통과하지 못하면 항목별 사유를 LLM에 반환해 스펙을 고치게 해요' },
                },
              ]}
            />

            <h4 className="pp-case-sub">False Positive를 막으려면: 조회 범위를 LLM에 맡기지 않기</h4>
            <p className="pd-p">사용자가 캠페인 이름을 정확히 입력하지 않아도 찾을 수 있도록, 지시문에 "결과가 0건이면 캠페인 이름 조건을 부분 일치로 넓혀 다시 조회하라"는 규칙을 두었습니다. "iphone18 신학기 프로모션" 캠페인을 "iphone18"로만 불러도 찾을 수 있게 하려는 것이었습니다. 아래 질문에는 조건이 두 가지 들어 있습니다.</p>
            <figure className="pp-question" aria-label="조건 두 가지가 들어 있는 질문">
              <p className="pp-q-text">
                <span className="pp-q-part"><span className="pp-q-seg">iphone 캠페인에서</span><span className="pp-q-tag"><b>1</b> 캠페인 이름 조건</span></span>
                <span className="pp-q-part"><span className="pp-q-seg">완전일치이면서 입찰가가 1,000원 이하인 키워드</span><span className="pp-q-tag"><b>2</b> 키워드 조건</span></span>
                <span className="pp-q-rest">알려줘</span>
              </p>
            </figure>
            <Trouble
              problem={<p className="pd-p">이 질문의 정답은 0건이었습니다. iphone 캠페인은 있었지만 2번 조건에 맞는 키워드가 없었기 때문입니다. 그런데 LLM은 캠페인 이름 조건을 넓혀, 이름에 iphone이 들어간 다른 캠페인 3개(예: iphone17e, iphone18, iphone18 Pro)의 키워드 목록을 조회해 답했습니다. 없는 것을 있다고 답한 거짓 양성(False Positive)입니다. 사용자는 묻지 않은 캠페인의 데이터를 그럴듯한 답으로 받은 셈입니다.</p>}
              cause={<p className="pd-p">0건이 나오는 경우는 두 가지입니다. 찾는 캠페인이 없어서 0건일 수도 있고, 캠페인은 있지만 조건에 맞는 데이터가 없어서 0건일 수도 있습니다. 이름을 넓혀야 하는 것은 앞의 경우뿐이고, 뒤의 경우는 0건이 정답입니다. 하지만 LLM에게는 iphone 캠페인이 실제로 있는지 확인할 근거가 없었고, 0건이 나오자 규칙대로 이름부터 넓혔습니다. 편의를 위해 열어 둔 범위 변경이 묻지 않은 데이터로 답하는 경로가 됐습니다.</p>}
              fix={
                <>
                  <p className="pd-p">규칙을 없애면 이름 일부만 입력한 사용자는 캠페인을 찾지 못합니다. 부분 일치로 찾는 편의는 남기되, 이름을 넓혀도 되는지는 LLM이 아니라 1번 조건의 결과로 정하게 했습니다. 결과가 0건이면 도구가 1번 조건만으로 캠페인을 다시 찾습니다.</p>
                  <ol className="pp-num">
                    <li>이름이 정확히 일치하는 캠페인이 하나라도 있으면 이름을 넓히지 않고, 그 캠페인 안에서 2번 조건으로 조회한 결과로만 답합니다. 이 질문에서는 iphone 캠페인이 있으므로 LLM은 0건으로 답합니다.</li>
                    <li>정확히 일치하는 캠페인이 없을 때만 도구가 이름을 넓혀 비슷한 후보를 찾아 반환하고, LLM은 그 가운데 어느 캠페인인지 사용자에게 묻습니다. 사용자가 고르면 그 캠페인으로 다시 조회합니다.</li>
                  </ol>
                </>
              }
            />

            <h4 className="pp-case-sub">쿼리가 맞아도, 승인한 대로 실행될까?</h4>
            <p className="pd-p">AI Agent는 조회와 분석 요청을 승인 카드로 보여 주고, 사용자가 확인하고 승인한 요청만 실행합니다.</p>
            <Trouble
              problem={<p className="pd-p">사용자가 승인한 요청을 그대로 실행하는 것은 당연해 보이지만, LLM은 한 턴 안에서 자신이 수행할 작업을 스스로 바꾸는 일이 종종 있습니다. 승인 카드에서 사용자가 확인한 요청은 LLM이 앞서 만든 출력인데, 승인한 뒤 LLM이 실행 인자를 다시 만들면 실제로 실행되는 요청은 LLM의 새 출력이 됩니다. 예를 들어 사용자가 iphone 캠페인의 키워드 조회만 남기고 승인해도, 다시 만든 인자에서 캠페인 조건이 빠지거나 체크를 해제한 요청이 되살아날 수 있습니다. 사용자는 승인 카드를 확인하고 승인했지만, 실행되는 것은 확인한 적 없는 요청인 셈입니다.</p>}
              cause={<p className="pd-p">가장 간단한 방법은 지시문으로 LLM이 인자를 다시 만들지 못하게 막는 것입니다. "승인한 인자를 그대로 다시 보내라"고 적는 식입니다. 하지만 실행 도구가 인자를 받는 한, LLM이 보내는 인자는 지시문을 따르더라도 새로 만든 출력입니다. LLM은 같은 요청에도 같은 인자를 낸다는 보장이 없고, 지시문으로 강제해도 그 규칙을 벗어날 수 있습니다. 실행 경로에 LLM이 남아 있는 한 승인한 내용과 실행 내용이 같다고 믿을 수 없습니다.</p>}
              fix={<p className="pd-p">그래서 승인 이후의 실행 경로에서 LLM을 뺐습니다. 실행 도구가 인자를 아예 받지 않고 승인한 요청의 ID만 받아, 승인 전에 보관해 둔 요청을 그대로 꺼내 실행하게 했습니다.</p>}
            />
            <FlowDiagram
              label="승인한 요청을 ID로 찾아 그대로 실행하는 순서"
              lanes={[
                {
                  label: '보관 → 승인 → ID 전달 → 실행',
                  steps: [
                    { actor: '런타임', title: '검증한 요청을 ID와 함께 보관' },
                    { actor: '사용자', title: '요청 확인 후 승인' },
                    { actor: '백엔드', title: '선택한 요청의 ID만 전달', tone: 'key' },
                    { actor: '실행 도구', title: 'ID에 보관된 요청을 그대로 실행', sub: '실행 인자를 받지 않아요' },
                  ],
                },
              ]}
            />
          </>
        ),
      },
    ],
  },
  {
    key: 'be',
    label: 'Backend',
    intro: (
      <p className="pd-p">Backend 파트에서는 로그인 인증(DynamoDB), 감사 이력, 운영 알림을 개발했습니다.</p>
    ),
    tech: ['Kotlin', 'Spring Boot', 'JPA', 'PostgreSQL', 'DynamoDB', 'AWS'],
    parts: [
      {
        id: 'be-ops',
        title: '장애가 클수록 조용해지는 알림 구조 바꾸기',
        content: (
          <>
            <p className="pd-p">AdOnChat 백엔드 서버는 ECS에서 실행되고, 에러가 나면 앱이 직접 알림을 보냅니다. 이 알림은 서버가 살아 있는 동안 생긴 에러만 알릴 수 있습니다. 서버가 멈추거나 죽으면 알림을 보낼 앱도 함께 멈추기 때문에, 장애가 심각할수록 오히려 알림이 조용해지는 구조였습니다. 그래서 서버 안의 에러는 기존 알림에 맡기고, 서버가 멈추거나 죽는 경우를 앱 밖에서 알아채는 알림을 더했습니다.</p>

            <h4 className="pp-case-sub">신호가 끊기면 울리는 하트비트</h4>
            <Trouble
              problem={<p className="pd-p">앱이 멈추면 알림을 보내는 기능도 함께 멈춥니다. 알림이 오지 않을 때 정상이라서 조용한 것인지, 서버가 멈춰서 조용한 것인지 구분할 수 없었습니다.</p>}
              cause={<p className="pd-p">감시받는 앱과 알림을 보내는 쪽이 같았습니다. 앱 안의 코드로는 앱이 멈췄다는 사실을 알릴 수 없습니다. 앱 밖에서 에러 로그를 지켜보는 것만으로도 부족합니다. 멈춘 앱은 에러 로그도 남기지 않기 때문에, 에러가 생기기를 기다리는 방식으로는 침묵을 잡을 수 없습니다.</p>}
              fix={<p className="pd-p">하트비트는 앱이 정상적으로 동작하는 동안 계속 보내는 "살아 있다"는 신호입니다. 받는 쪽은 신호가 끊기면 앱이 멈췄다고 판단합니다. 작업이 정상적으로 끝날 때마다 CloudWatch 커스텀 메트릭으로 하트비트를 보내고, 정해진 시간 동안 하트비트가 들어오지 않으면 앱 밖의 CloudWatch 알람이 울리게 했습니다. 에러가 생긴 것이 아니라 정상 신호가 끊긴 것 자체를 멈췄다는 증거로 삼은 것입니다.</p>}
            />

            <h4 className="pp-case-sub">서버가 죽었는데 왜 알람이 울리지 않을까?</h4>
            <Trouble
              problem={<p className="pd-p">하트비트는 신호가 끊긴 사실만 알려 줍니다. 백엔드 서버가 메모리 부족으로 종료돼도 새 서버가 뜨면 신호는 다시 들어오고, 서버가 왜 죽었는지는 어디에도 남지 않습니다. 같은 원인으로 계속 죽었다 살아나도 알아챌 방법이 없었습니다.</p>}
              cause={<p className="pd-p">ECS가 종료된 태스크를 바로 새 태스크로 바꿔 서비스는 겉으로 정상처럼 보였고, 종료 사실과 원인을 따로 알리는 장치가 없었습니다. ECS는 태스크를 복구할 뿐 알려 주지는 않습니다.</p>}
              fix={
                <>
                  <p className="pd-p">처음에는 메모리 사용률 임계치 알람을 검토했습니다. 하지만 백엔드 서버는 평소에도 사용률이 높아 임계치 알람이 매일 울릴 상황이었고, 매일 울리는 알람은 정말 위험한 순간을 알려 주지 못합니다. <strong>그래서 사용률 대신 실제로 메모리 때문에 종료된 이벤트를 잡기로 했습니다.</strong> EventBridge 규칙이 ECS 태스크 종료 이벤트 가운데 다음 두 경우만 알리게 했습니다.</p>
                  <table className="pd-table">
                    <thead>
                      <tr><th scope="col">종료 원인</th><th scope="col">판정 기준</th></tr>
                    </thead>
                    <tbody>
                      <tr><td>컨테이너 메모리 한도 초과</td><td>ECS가 남기는 종료 사유 <code>OutOfMemoryError</code></td></tr>
                      <tr><td>JVM 힙 고갈</td><td><code>-XX:+ExitOnOutOfMemoryError</code> 옵션으로 종료할 때의 exit code 3</td></tr>
                    </tbody>
                  </table>
                </>
              }
            />

            <h4 className="pp-case-sub">서버가 죽기 전에 알 수는 없을까? Full GC 감지</h4>
            <Trouble
              problem={<p className="pd-p">종료 알림으로 서버가 메모리 때문에 죽었다는 사실은 알 수 있게 됐지만, 이 알림은 서버가 이미 죽은 뒤에야 옵니다. 종료까지 가지 않은 메모리 압박은 여전히 보이지 않았습니다.</p>}
              cause={<p className="pd-p">Full GC가 일어나는지 볼 수단이 없었습니다.</p>}
              fix={<p className="pd-p">GC 로그를 수집하고 CloudWatch 메트릭 필터로 Full GC 건수를 세어 알람을 걸었습니다. 이후 이 알람은 백엔드 서버가 Full GC로 약 3초 멈춘 것을 처음 잡아냈고, 수집해 둔 GC 로그는 원인이 된 예약 작업(결과를 미리 계산해 두는 정기 작업)을 찾는 근거가 됐습니다.</p>}
            />

            <Limits
              items={[
                'exit code 137로 끝난 종료는 알리지 않습니다. 배포 중 stop timeout을 넘겨 SIGKILL로 종료된 경우도 같은 코드를 남겨 메모리 문제와 구분할 수 없기 때문입니다.',
              ]}
            />
          </>
        ),
      },
      {
        id: 'be-session',
        title: '로그인 세션의 동시 갱신 경합과 TTL 삭제 지연 막기',
        content: (
          <>
            <h4 className="pp-case-sub">DynamoDB를 선택한 이유</h4>
            <p className="pd-p">로그인 세션과 로그인 실패 카운터는 시간이 지나면 만료되는 데이터입니다. 이런 데이터의 저장소로 흔히 쓰는 Redis와 DynamoDB를 비교했습니다.</p>
            <table className="pd-table cols3">
              <thead>
                <tr><th scope="col">기준</th><th scope="col">Redis</th><th scope="col">DynamoDB</th></tr>
              </thead>
              <tbody>
                <tr><td>서버 관리</td><td>노드를 늘 띄워 두고 관리해요</td><td>없어요</td></tr>
                <tr><td>비용</td><td>요청이 적어도 노드 비용이 고정으로 나가요</td><td>사용한 만큼만 내요</td></tr>
                <tr><td>응답 속도</td><td>메모리에서 읽어 더 빨라요</td><td>Redis보다 느려요</td></tr>
                <tr><td>만료 처리</td><td>만료 시각이 지나면 바로 없는 키로 처리해요</td><td>만료 뒤 지워질 때까지 read, write 대상이에요</td></tr>
              </tbody>
            </table>
            <p className="pd-p">만료로 유효 기간이 정해지는 데이터만 보면 Redis가 더 잘 맞습니다. 만료 시각이 지나면 바로 없는 데이터가 되므로, 애플리케이션이 시각을 따로 비교하지 않아도 됩니다. 그럼에도 DynamoDB를 고른 것은 팀에 따로 DevOps 조직이 없어 개발자가 관리할 인프라를 줄여야 했고, AdOnChat은 B2B 서비스라 응답 지연을 조금 줄이는 것보다 인프라 비용을 줄이는 쪽이 우선이었기 때문입니다. 응답 속도와 만료 처리의 정확함을 내주는 대신 관리할 서버와 고정 비용을 줄였고, 만료된 항목은 TTL로 지우게 했습니다. 이 선택 뒤에 두 가지 문제를 풀어야 했습니다. 하나는 같은 세션을 동시에 바꾸는 요청의 경합으로, Redis를 골랐어도 행 락(lock)이 없어 똑같이 생기는 문제입니다. 다른 하나는 TTL 삭제가 늦게 일어나는 문제로, DynamoDB를 고르며 받아들인 비용입니다.</p>

            <h4 className="pp-case-sub">동시 갱신을 탈취로 오인하는 문제</h4>
            <Trouble
              problem={<p className="pd-p">refresh 토큰은 쓸 때마다 새 토큰으로 바뀌고, 백엔드는 이미 바뀐 토큰이 다시 오면 탈취로 보고 세션을 폐기합니다. 그런데 access 토큰이 만료된 순간 여러 탭이나 한 화면의 여러 API 요청이 각자 갱신을 시도하면, 같은 토큰으로 갱신 요청이 동시에 들어올 수 있습니다. 이때 정상 사용자의 세션이 폐기될 수 있었습니다. 사용자 입장에서는 아무 잘못 없이 갑자기 로그아웃되는 셈입니다.</p>}
              cause={<p className="pd-p">저장된 토큰을 확인하는 동작과 바꾸는 동작이 따로 실행됐습니다. 두 요청이 모두 확인을 통과한 뒤 각자 새 토큰을 발급했습니다.</p>}
              fix={<p className="pd-p">두 동작을 DynamoDB의 쓰기 한 번으로 합쳤습니다. <strong>저장된 토큰 ID(jti)가 요청 토큰의 jti와 같을 때만 새 jti로 바꾸는 조건부 쓰기를 써서 동시에 온 요청 가운데 하나만 갱신에 성공하게 했습니다.</strong> 늦게 도착한 요청은 토큰 재사용이 아니라 동시 갱신 경합이므로, 세션을 지우거나 감사 이력을 남기지 않고 세션 만료로 응답합니다.</p>}
            />
            <ThreadDiagram
              label="같은 refresh 토큰으로 동시에 갱신할 때 바꾸기 전과 후의 처리. 열은 각 요청, 행은 시간 순서"
              actors={['요청 A', '요청 B (같은 refresh 토큰)']}
              panels={[
                {
                  label: 'Before: 확인과 변경을 따로 실행',
                  cells: [
                    { row: 1, col: 0, title: '저장된 토큰 확인', sub: '통과', tone: 'miss' },
                    { row: 1, col: 1, title: '저장된 토큰 확인', sub: '통과', tone: 'miss' },
                    { row: 2, col: 0, title: '새 토큰 발급' },
                    { row: 2, col: 1, title: '새 토큰 발급' },
                    { row: 3, col: 'both', title: '브라우저가 다음 요청에 이미 바뀐 토큰을 보내요' },
                    { row: 4, col: 'both', title: '백엔드가 탈취로 보고 세션을 폐기해요', tone: 'miss' },
                  ],
                },
                {
                  label: 'After: 조건부 쓰기 한 번으로 처리',
                  cells: [
                    { row: 1, col: 0, title: 'jti가 같을 때만 새 jti로 교체', sub: '조건 통과', tone: 'key' },
                    { row: 2, col: 0, title: '갱신 성공' },
                    { row: 2, col: 1, via: 'A가 먼저 반영된 뒤', title: 'jti가 같을 때만 새 jti로 교체', sub: '이미 바뀌어 조건을 통과하지 못해요' },
                    { row: 3, col: 1, title: '세션 만료로 응답', sub: '세션은 지우지 않아요' },
                  ],
                },
              ]}
            />

            <h4 className="pp-case-sub">TTL을 100% 믿을 수 있을까?</h4>
            <p className="pd-p">무차별 대입 공격(brute force)을 늦추기 위해 같은 IP에서 60초 안에 로그인이 5번 실패하면 그 IP를 10분 동안 막습니다. 카운터 값을 읽어 차단 여부를 판정한 뒤 DynamoDB의 원자적 증가(<code>ADD</code>)로 실패 횟수를 늘리게 했습니다.</p>
            <Trouble
              problem={<p className="pd-p">차단 기록은 TTL로 지웁니다. 그런데 기록이 남아 있는지로 차단 여부를 판정하면, 10분이 지나도 기록이 지워지기 전까지 사용자가 계속 막힐 수 있었습니다.</p>}
              cause={<>
                <p className="pd-p">DynamoDB의 TTL은 정해진 시각에 항목을 지우는 예약이 아닙니다. 만료 시각이 지난 항목을 DynamoDB가 백그라운드에서 나중에 지우고, 지워지기 전까지는 만료된 항목도 read와 write 작업의 대상이 됩니다.</p>
                <p className="pp-source">출처: <a href="https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/ttl-expired-items.html" target="_blank" rel="noopener noreferrer">Amazon DynamoDB Developer Guide, Working with expired items and time to live (TTL) ↗</a></p>
              </>}
              fix={<p className="pd-p">차단 여부는 기록이 남아 있는지가 아니라, 읽을 때 차단 종료 시각과 현재 시각을 비교해 판정했습니다.</p>}
            />

            <Limits
              items={[
                '동시 갱신 경합을 피하는 흔한 방법인 유예 구간(이전 토큰을 잠시 더 받아 주는 구간)은 두지 않았습니다. 그래서 동시에 갱신한 요청 가운데 늦은 쪽은 세션 만료 응답을 받습니다. 유예 구간 동안 이전 토큰이 유효하면 그만큼 탈취 탐지가 느슨해지기 때문에 이 방식을 택했습니다.',
                '실패 카운터는 판정과 증가가 분리되어 있어 동시 요청에서 횟수가 조금 어긋날 수 있습니다. 목적이 무차별 대입 공격의 완화라서 완벽한 분산 정합보다 단순한 구조를 택했습니다.',
              ]}
            />
          </>
        ),
      },
      {
        id: 'be-data',
        title: '조회 후 저장의 경합과 감사 이력 유실 막기',
        content: (
          <>
            <p className="pd-p">저장하기 전에 애플리케이션이 조건을 먼저 조회해 확인하는 방식은 동시 요청에 약합니다. 조회와 저장 사이에 다른 요청이 끼어들면 두 요청이 모두 확인을 통과하기 때문입니다. 인증정보 중복 등록과 마지막 운영자 강등이 이런 경우였습니다. 이와 함께 데이터를 바꿀 때마다 남기는 감사 이력을 언제 저장할지도 설계했습니다.</p>

            <h4 className="pp-case-sub">저장 전 조회로는 막지 못하는 중복 등록</h4>
            <Trouble
              problem={<p className="pd-p">같은 광고 매체 인증정보는 두 번 등록되지 않아야 합니다. 그런데 저장 전 중복 조회로는 동시에 들어온 두 등록 요청을 막지 못했습니다.</p>}
              cause={<p className="pd-p">두 요청이 모두 조회를 통과한 뒤 저장했습니다. 게다가 인증정보는 같은 값도 암호화할 때마다 암호문이 달라져, 저장된 암호문으로는 중복을 판별할 수도 없었습니다.</p>}
              fix={<p className="pd-p">중복 판정을 저장 시점의 DB에 맡겼습니다. 인증정보의 SHA-256 지문을 함께 저장하고, 삭제되지 않은 행에만 적용되는 부분 유니크 인덱스를 두었습니다. 동시에 들어온 중복 등록은 DB 제약이 막고, 삭제한 뒤 다시 등록하는 것은 허용됩니다. 사전 조회는 사용자에게 중복을 안내하는 용도로만 남겼습니다.</p>}
            />

            <h4 className="pp-case-sub">남은 운영자 수를 믿어도 될까?</h4>
            <Trouble
              problem={<p className="pd-p">운영자는 최소 한 명 남아 있어야 합니다. 그런데 운영자 A와 B가 동시에 서로를 강등하면 운영자가 0명이 될 수 있었습니다. 운영자가 0명이 되면 운영자 권한을 되돌려 줄 사람도 남지 않습니다.</p>}
              cause={<p className="pd-p">두 요청이 락 없이 남은 인원을 세어, 둘 다 "한 명 남는다"로 확인을 통과했습니다.</p>}
              fix={<p className="pd-p">강등 요청이 활성 운영자 행 전체에 비관적 락(<code>PESSIMISTIC_WRITE</code>)을 걸어 한 번에 하나씩 처리되게 하고, 락을 획득한 뒤에 남은 인원을 다시 세도록 했습니다. 락은 ID 순서로 획득해 교착 상태를 막았습니다.</p>}
            />
            <ThreadDiagram
              label="운영자 A와 B가 동시에 서로를 강등할 때 바꾸기 전과 후의 처리. 열은 각 요청, 행은 시간 순서"
              actors={['A의 요청 (B를 강등)', 'B의 요청 (A를 강등)']}
              panels={[
                {
                  label: 'Before: 락 없이 확인',
                  cells: [
                    { row: 1, col: 0, title: '남은 운영자 수 확인', sub: '"한 명 남는다"로 통과', tone: 'miss' },
                    { row: 1, col: 1, title: '남은 운영자 수 확인', sub: '"한 명 남는다"로 통과', tone: 'miss' },
                    { row: 2, col: 0, title: 'B 강등' },
                    { row: 2, col: 1, title: 'A 강등' },
                    { row: 3, col: 'both', title: '운영자 0명', tone: 'miss' },
                  ],
                },
                {
                  label: 'After: 락을 획득한 뒤 인원을 다시 확인 (B는 강등 전에 받은 토큰을 쓰는 경우)',
                  cells: [
                    { row: 1, col: 0, title: '활성 운영자 행 락 획득', tone: 'key' },
                    { row: 1, col: 1, span: 3, title: '락 대기', tone: 'wait' },
                    { row: 2, col: 0, title: '인원을 다시 세고 B 강등' },
                    { row: 3, col: 0, title: '커밋하면서 락 해제' },
                    { row: 4, col: 1, via: 'A 커밋 후', title: '락 획득 후 인원 다시 확인', sub: 'A 한 명만 남아 있어요' },
                    { row: 5, col: 1, title: '마지막 운영자라 거부', sub: '충돌 오류로 응답' },
                  ],
                },
              ]}
            />

            <h4 className="pp-case-sub">감사 이력은 언제 저장해야 할까?</h4>
            <p className="pd-p">감사 이력은 누가 어떤 데이터를 무엇에서 무엇으로 바꿨는지 남기는 기록입니다. 서비스마다 기록 코드를 넣으면 빠뜨리는 경로가 생길 수 있어서 엔티티 공통 상위 클래스(<code>BaseEntity</code>)의 JPA 콜백이 감사 이벤트를 만들도록 공통화했습니다. 남은 문제는 이 이벤트를 언제 저장하느냐였고, 저장 시점에 따라 감사 이력 처리가 실패했을 때의 결과가 달라집니다.</p>
            <table className="pd-table">
              <thead>
                <tr><th scope="col">저장 방식</th><th scope="col">감사 이력 처리가 실패하면</th></tr>
              </thead>
              <tbody>
                <tr className="is-excluded"><td>업무 트랜잭션 안에서 감사 이력까지 저장</td><td>정상적인 업무 변경까지 롤백돼요.</td></tr>
                <tr className="is-excluded"><td>커밋한 뒤 메모리의 이벤트만 처리</td><td>다시 처리할 근거가 남지 않아요.</td></tr>
                <tr><td>같은 트랜잭션에 Outbox 이벤트를 저장하고, 커밋 뒤 스케줄러가 반영</td><td>커밋된 업무 변경은 그대로 두고 Outbox 이벤트로 다시 처리해요.</td></tr>
              </tbody>
            </table>
            <p className="pd-p">감사 이력 때문에 정상 업무가 실패하거나 기록이 조용히 사라지는 두 실패를 모두 피해야 했습니다. <strong>그래서 업무 변경과 Outbox 이벤트 저장은 같은 트랜잭션으로 묶고, 감사 이력 반영은 커밋 이후 스케줄러가 맡도록 설계했습니다.</strong> Outbox는 후속 처리할 이벤트를 저장해 두는 테이블입니다.</p>
            <FlowDiagram
              label="같은 트랜잭션에서 처리하는 범위와 커밋 이후 따로 처리하는 범위"
              lanes={[
                {
                  label: '같은 트랜잭션',
                  steps: [
                    { actor: '업무 서비스', title: '업무 데이터 변경' },
                    { actor: '트랜잭션 동기화', title: 'Outbox 이벤트 저장', tone: 'key' },
                    { actor: '트랜잭션', title: '커밋', sub: 'Outbox 저장에 실패하면 업무 변경도 롤백돼요' },
                  ],
                },
                {
                  label: '커밋 이후 별도 처리',
                  steps: [
                    { actor: '스케줄러', title: 'Outbox 조회' },
                    { actor: '스케줄러', title: '감사 이력 반영' },
                  ],
                  loop: { from: 1, to: 0, label: '실패하면 Outbox 이벤트로 다시 처리해요' },
                },
              ]}
            />

            <Limits
              items={[
                '운영자 강등은 활성 운영자 전체를 잠그므로 동시에 들어온 강등 요청은 차례로 처리됩니다. 운영자 수가 적어 전체 행을 잠가도 비용이 크지 않아 이 방식을 택했습니다.',
                '감사 이력은 커밋 이후 스케줄러가 반영하므로 업무 변경 직후에는 아직 조회되지 않을 수 있습니다.',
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
    intro: (
      <p className="pd-p">Frontend 파트에서는 채팅, 광고 계정 연동, 어드민 화면을 개발했습니다.</p>
    ),
    tech: ['React', 'TypeScript', 'Vite', 'Ant Design', 'TanStack Query'],
    parts: [
      {
        id: 'fe-1',
        title: 'API 성능은 개선되었는데, 왜 아직도 느릴까?',
        content: (
          <>
            <p className="pd-p">메시지가 많은 채팅에 들어가면 채팅 화면에 최신 메시지가 약 3.6초 뒤에야 보였습니다. 채팅방에 들어갈 때마다 매번 3초 넘게 기다려야 했던 것입니다. API는 0.1초 안에 응답했으므로 느린 것은 서버가 아니라 응답을 받은 뒤의 브라우저 처리였습니다. 그래서 Chrome Performance로 채팅 화면의 렌더링 과정을 나눠 보고, 하나를 고칠 때마다 다시 측정해 남은 시간에서 다음 원인을 찾았습니다.</p>

            <h4 className="pp-case-sub">같은 목록을 20번이나 다시 그리고 있었다</h4>
            <Trouble
              problem={<p className="pd-p">Performance trace를 보니 진입하는 동안 같은 메시지 목록을 그리는 작업이 20번 반복됐고, 한 번에 약 0.1초씩 모두 약 2.3초가 걸렸습니다. 같은 구간에 스크롤 이벤트는 79번 일어났습니다.</p>}
              cause={
                <>
                  <p className="pd-p">채팅에 진입하면 화면은 최신 메시지가 보이도록 맨 아래로 smooth 스크롤합니다. smooth 스크롤은 스크롤 위치를 한 번에 옮기지 않고 여러 프레임에 걸쳐 조금씩 옮기는 애니메이션이라, 바닥에 닿기까지 스크롤 이벤트가 여러 번 일어납니다.</p>
                  <p className="pd-p">채팅 영역 컴포넌트에는 스크롤할 때마다 호출되는 스크롤 리스너와, 요소가 화면에 들어오고 나가는 것을 감지하는 IntersectionObserver가 붙어 있었습니다. 이 둘이 스크롤 도중 컴포넌트의 상태를 계속 바꿨습니다. React는 상태가 바뀐 컴포넌트를 다시 렌더링하고, 따로 막지 않으면 그 자식 컴포넌트도 모두 다시 렌더링합니다. 그래서 내용이 그대로인 메시지 말풍선 전체가 상태가 바뀔 때마다 다시 그려졌습니다.</p>
                </>
              }
              fix={
                <>
                  <p className="pd-p">처음에는 IntersectionObserver 콜백에 throttle을 거는 방법을 검토했습니다. throttle은 정해진 시간 동안 콜백이 한 번만 실행되게 호출 횟수를 제한하는 기법입니다. 하지만 횟수가 줄어도 상태가 바뀔 때마다 말풍선 전체를 다시 그리는 것은 그대로여서, 한 번 렌더링하는 비용은 줄지 않습니다.</p>
                  <p className="pd-p"><strong>진입할 때는 반복 렌더링을 일으키던 스크롤 애니메이션 자체를 없앴습니다.</strong> <code>useLayoutEffect</code>는 React가 DOM을 바꾼 뒤 브라우저가 화면을 그리기 전에 실행되는 훅이라, 여기서 스크롤 위치를 바닥으로 바로 옮기면 첫 화면부터 최신 메시지가 보입니다. 스크롤 이벤트는 1번으로 줄어 목록을 반복해서 다시 그리는 일이 사라졌고, 진입 시간은 약 3.6초에서 약 0.7초로 줄었습니다.</p>
                  <p className="pd-p">진입한 뒤 사용자가 긴 채팅을 직접 스크롤할 때도 같은 상태 변화가 일어납니다. 그래서 말풍선 컴포넌트(<code>MessageBubble</code>)를 <code>React.memo</code>로 감싸, 채팅 영역이 다시 렌더링돼도 내용이 그대로인 말풍선은 다시 그리지 않게 했습니다. <code>React.memo</code>는 넘겨받은 props가 이전과 같으면 컴포넌트를 다시 실행하지 않고 이전 결과를 재사용합니다. 말풍선에 넘기는 콜백은 <code>useCallback</code>으로 고정해, 렌더링할 때마다 새 함수가 만들어져 비교가 깨지지 않게 했습니다.</p>
                </>
              }
            />
            <ChatSketch variant="rerender" label="진입 스크롤 중 말풍선 전체를 다시 그리던 화면과 처음부터 바닥에서 시작하는 화면" />

            <h4 className="pp-case-sub">대화 기록을 처음부터 전부 그려야 할까?</h4>
            <Trouble
              problem={<p className="pd-p">반복 렌더링을 없앤 뒤 다시 재 보니 진입에 아직 약 0.7초가 걸렸고, 그 가운데 첫 렌더가 약 0.5초 동안 화면을 멈췄습니다.</p>}
              cause={<p className="pd-p">채팅 화면이 대화 기록 전체를 한 번에 받아 그렸습니다. 브라우저는 화면을 그리는 작업과 사용자 입력 처리를 같은 메인 스레드에서 하므로, 말풍선을 한꺼번에 많이 만드는 동안에는 화면이 멈춘 것처럼 보입니다.</p>}
              fix={<p className="pd-p">진입할 때 먼저 필요한 것은 최신 메시지뿐이므로, 처음에는 최근 질문 20개와 답변만 불러오게 했습니다. 사용자가 위로 스크롤하면 이전 기록을 이어서 조회하는 커서 기반 페이지네이션을 적용했습니다. 커서 기반 페이지네이션은 몇 번째 페이지인지가 아니라 마지막으로 받은 항목의 위치(커서)를 기준으로 그 앞의 기록을 요청하는 방식입니다. 첫 렌더는 약 0.1초로 줄었습니다.</p>}
            />
            <ChatSketch variant="paging" label="최근 질문 20개와 답변을 먼저 불러오고 이전 기록은 위로 스크롤할 때 조회하는 범위" />

            <h4 className="pp-case-sub">입력할 때 멈추는 화면: 목록과 입력창의 레이아웃 분리</h4>
            <Trouble
              problem={<p className="pd-p">입력할 때도 화면이 자꾸 멈췄습니다. 메인 스레드를 50ms 넘게 점유하는 작업인 롱태스크가 글자를 입력할 때마다 생겼습니다. 롱태스크가 실행되는 동안에는 다음 입력이 화면에 늦게 반영됩니다.</p>}
              cause={
                <>
                  <p className="pd-p">입력창은 내용이 길어지면 높이가 늘어납니다. 입력창 높이가 바뀔 때마다 브라우저가 메시지 목록 안의 말풍선까지 레이아웃을 다시 계산했습니다.</p>
                  <p className="pd-p">메시지가 200개 넘게 쌓인 목록이라 처음에는 목록 길이를 의심해 가상 스크롤을 검토했습니다. 가상 스크롤은 화면에 보이는 말풍선만 DOM에 두는 방식입니다. 목록 길이가 원인이라면 전체 기록을 불러온 채 스크롤할 때도 화면이 멈춰야 합니다. 그런데 롱태스크는 스크롤할 때는 없고 입력할 때만 생겼습니다. 목록을 줄이기보다 입력창의 변화가 목록의 레이아웃 계산으로 번지지 않게 막는 것이 원인에 맞는 조치였습니다.</p>
                </>
              }
              fix={<p className="pd-p">메시지 목록에 <code>contain: strict</code>를 적용했습니다. 이 CSS 속성은 요소의 크기와 레이아웃, 그리기가 바깥과 독립적이라고 브라우저에 알려, 바깥 요소가 바뀌어도 그 안을 다시 계산하지 않게 합니다. 그래서 입력창 높이가 바뀌어도 메시지 목록 안의 레이아웃은 다시 계산되지 않습니다.</p>}
            />
            <ChatSketch variant="contain" label="입력창 높이 변화가 메시지 목록의 레이아웃 계산으로 번지지 않도록 나눈 경계" />

            <Metrics
              items={[
                { label: '최신 메시지 표시', before: 3.6, after: 0.2, unit: '초' },
                { label: '초기 API 응답 크기', before: 330, after: 44, unit: 'KB' },
                { label: '타이핑 롱태스크', before: 26, after: 1, unit: '회' },
              ]}
            />
            <dl className="pd-metric-notes">
              <div><dt>진입 측정</dt><dd>메시지가 200개 이상인 채팅에 들어가, 기록을 요청한 순간부터 최신 메시지가 화면에 처음 그려질 때까지 쟀습니다. 매번 서버에서 새로 받도록 브라우저 캐시를 껐고, 개선 후 값은 3번 잰 값의 가운데 값입니다.</dd></div>
              <div><dt>입력 측정</dt><dd>메시지 200개 이상을 모두 불러온 상태에서 26글자를 입력하며 롱태스크 수를 셌습니다. 느린 기기에서도 차이가 드러나도록 Chrome 개발자 도구로 CPU를 4배 느리게 했습니다.</dd></div>
            </dl>
          </>
        ),
      },
    ],
  },
]
