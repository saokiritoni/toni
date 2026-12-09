import { ExportOutlined } from '@ant-design/icons'
import { Image, Typography } from 'antd'
import archFull from '../assets/intern-architecture.png'
import archImg from '../assets/intern-architecture-1600.png'
import FlowDiagram from '../components/FlowDiagram'
import WorkParts from '../components/WorkParts'
import ProjectMeta from './ProjectMeta'
import TechBlock from './TechBlock'

export default function AdAnalyticsDetail() {
  return (
    <>
      <p className="pd-catch">자연어 질문으로 광고 성과를 조회하는 AI 분석 서비스</p>
      <ProjectMeta projectKey="ad-analytics" facts={['2026.02 – 2026.03 (2주)']} />

      <div className="pd-block">
        <h4>개요</h4>
        <p className="pd-p">마케터는 매체마다 대시보드를 조작하고 그 결과를 엑셀로 다시 정리해야 했습니다. 이 반복 업무를 줄이려고 광고 데이터 수집부터 자연어 조회와 주간 리포트 생성까지 설계하고 개발했습니다.</p>
      </div>

      <div className="pd-block">
        <h4>아키텍처 (AWS)</h4>
        {/* 전체 구성도로 큰 그림을 먼저 보이고, 그 아래 흐름 그림으로 핵심 흐름 두 가지를 읽게 한다.
            구성도는 글자가 작아 화면에는 줄인 그림을 두고, 누르면 원본을 확대해 볼 수 있게 한다 */}
        <h5 className="pd-subhead">전체 구성</h5>
        <figure className="pd-figure">
          <Image
            src={archImg}
            alt="AWS 아키텍처 전체 구성도. API Gateway와 Cognito 인증, VPC 안 EC2의 Spring Boot 서버, Bedrock과 Athena 조회, 매일 실행되는 수집 배치, 주간 리포트 생성 흐름"
            width="100%"
            preview={{ src: archFull, cover: <span className="pd-figure-cover">크게 보기</span> }}
          />
          <figcaption>그림을 클릭해 크게 확인하세요.</figcaption>
        </figure>
        <h5 className="pd-subhead">주요 흐름</h5>
        <FlowDiagram
          label="광고 데이터 수집과 자연어 조회 흐름"
          lanes={[
            {
              label: '데이터 수집: 매일 03:00',
              steps: [
                { actor: 'EventBridge', title: '수집 일정 실행', sub: '매체마다 일정을 따로 둬요' },
                { actor: 'SQS', title: '수집 요청 전달', sub: '매체마다 메시지 1건' },
                { actor: 'Lambda', title: '광고 성과 수집', sub: 'Google Ads, Kakao Moment API를 호출해요' },
                { actor: 'S3', title: 'Parquet 저장' },
                { actor: 'Glue', title: '파티션 등록', sub: 'Athena로 조회할 수 있게 돼요' },
              ],
              note: '매체마다 메시지를 따로 보내서, 한 매체의 수집이 실패해도 다른 매체의 수집은 그대로 진행돼요.',
            },
            {
              label: '자연어 조회',
              steps: [
                { actor: '사용자', title: '질문 입력', sub: '채팅 화면' },
                { actor: 'Spring Boot', title: 'Bedrock 호출', sub: '질문과 조회 도구를 함께 넘겨요' },
                { actor: 'Bedrock', title: 'SQL 생성', sub: 'Claude가 질문을 해석해 조회 도구를 호출해요', tone: 'key' },
                { actor: 'Athena', title: '광고 데이터 조회', sub: 'S3에 저장한 데이터를 읽어요' },
                { actor: 'Spring Boot', title: '답변 스트리밍', sub: '조회 결과로 만든 답변을 SSE로 보내요' },
              ],
            },
          ]}
        />
      </div>

      <div className="pd-block">
        <h4>진행한 일</h4>
        <WorkParts
          parts={[
            {
              title: '사용한 만큼 드는 비용을 예측하고 줄이기',
              content: (
                <>
                  <p className="pd-p">Bedrock, Athena, S3는 모두 사용한 만큼 비용이 듭니다. 그래서 Bedrock 호출 횟수, Athena가 읽는 데이터 양, S3 저장 기간을 각각 제한했습니다.</p>
                  <div className="pd-work-item">
                    <h5>1. 조회 반복 횟수 제한</h5>
                    <p className="pd-p">한 번의 조회로 답하기 어려운 질문은 앞선 조회 결과를 보고 다시 조회하게 했습니다. 다시 조회할 때마다 Bedrock 호출도 한 번씩 늘어나므로, 횟수에 제한이 없으면 질문 하나에 드는 비용을 예상할 수 없습니다. 그래서 조회 반복을 최대 5회로 제한했습니다.</p>
                  </div>
                  <div className="pd-work-item">
                    <h5>2. 대시보드 조회 결과 캐싱</h5>
                    <p className="pd-p">Athena는 조회할 때마다 S3의 데이터를 읽고, 읽은 데이터 양만큼 비용이 듭니다. 광고 데이터는 매일 03:00 수집 때만 바뀌므로, 다음 수집 전까지 같은 대시보드 조회는 같은 결과를 반환합니다.</p>
                    <p className="pd-p">그래서 대시보드 결과를 Redis에 1시간 캐시해, 같은 조회가 다시 들어오면 Athena를 거치지 않고 캐시한 결과를 반환하게 했습니다. 서버를 늘려도 캐시를 함께 쓸 수 있도록 서버 메모리 대신 Redis에 두었고, 대시보드 응답 시간은 약 99.6% 줄었습니다.</p>
                  </div>
                  <div className="pd-work-item">
                    <h5>3. 파일 성격에 따른 S3 보관 기간</h5>
                    <p className="pd-p">S3에 저장하는 파일은 다시 읽히는 방식이 달라 보관 기간을 따로 정했습니다. Excel 다운로드 링크는 1시간 뒤 만료되므로 파일은 1일 뒤 삭제하고, Athena 조회 결과는 다시 쓰지 않는 임시 파일이라 7일 뒤 삭제했습니다.</p>
                    <p className="pd-p">주간 리포트는 과거 리포트를 다시 조회하는 기능이 있어 지우지 않고, Standard → IA → Glacier IR 순으로 옮기도록 수명 주기 규칙을 구성했습니다. 옮기는 시점은 광고 계약 주기에 맞췄고, 리포트의 GB당 월 저장 단가는 Standard의 $0.023에서 Glacier IR의 $0.004로 낮아집니다.</p>
                  </div>
                </>
              ),
            },
          ]}
        />
      </div>

      <TechBlock projectKey="ad-analytics" />

      <div className="pd-block">
        <Typography.Link className="pd-link" href="https://kiritoni.tistory.com/55" target="_blank" rel="noopener">관련 글: AWS Athena 쿼리 성능 최적화하기 <ExportOutlined /></Typography.Link>
      </div>
    </>
  )
}
