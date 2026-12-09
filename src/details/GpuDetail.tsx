import { ExportOutlined } from '@ant-design/icons'
import { Image, Typography } from 'antd'
import applyImg from '../assets/gpu-apply.png'
import requestsImg from '../assets/gpu-requests.png'
import usersImg from '../assets/gpu-users.png'
import WorkParts from '../components/WorkParts'
import ProjectMeta from './ProjectMeta'
import TechBlock from './TechBlock'

export default function GpuDetail() {
  return (
    <>
      <p className="pd-catch">GPU 서버 사용 신청부터 자원 생성과 회수까지 관리하는 웹 서비스</p>
      <ProjectMeta projectKey="gpu" facts={['2025.07 – 2026.02 (8개월)', '서버 15대 / GPU 81개+']} />

      <div className="pd-block">
        <h4>개요</h4>
        <p className="pd-p">2025년 3월부터 GPU 서버 관리자로 일하며 반복하던 업무를 자동화하려고 만든 Kubernetes 기반 시스템입니다. 연구자의 데이터를 다루는 서버라 명령어 하나의 실수도 큰 부담이었습니다.</p>
      </div>

      <div className="pd-block">
        <h4>핵심 기능</h4>
        <ul className="pd-sublist">
          <li>신청 정보로 Linux 서버 계정을 만들고 Kubernetes 자원을 할당합니다.</li>
          <li>만료 기한이 지난 Pod와 웹 계정을 찾아 회수하고, 만료 예정과 삭제 알림을 Slack과 Email로 보냅니다.</li>
        </ul>
      </div>

      <div className="pd-block">
        <h4>화면</h4>
        {/* 신청서를 크게, 관리 화면 두 장을 오른쪽에 쌓아 둔다. 누르면 세 장을 넘겨 가며 크게 본다 */}
        <Image.PreviewGroup>
          <div className="pd-shots">
            <figure className="pd-shot is-main">
              <Image src={applyImg} alt="서버 신청서 화면. 우분투 계정명, 사용 만료일, GPU 기종을 선택해 서버를 신청한다" width="100%" preview={{ cover: <span className="pd-figure-cover">크게 보기</span> }} />
              <figcaption>서버 신청서</figcaption>
            </figure>
            <figure className="pd-shot">
              <Image src={requestsImg} alt="신청 현황 조회 화면. 신청마다 GPU 그룹, 이미지, 상태를 보여 준다" width="100%" preview={{ cover: <span className="pd-figure-cover">크게 보기</span> }} />
              <figcaption>신청 현황 조회</figcaption>
            </figure>
            <figure className="pd-shot">
              <Image src={usersImg} alt="관리자의 사용자 관리 화면. 사용자 목록과 역할, 상태를 관리한다" width="100%" preview={{ cover: <span className="pd-figure-cover">크게 보기</span> }} />
              <figcaption>사용자 관리 (관리자)</figcaption>
            </figure>
          </div>
        </Image.PreviewGroup>
      </div>

      <div className="pd-block">
        <h4>진행한 일</h4>
        <WorkParts
          parts={[
            {
              title: '서버 관리 방식의 단계적 자동화',
              content: (
                <>
                  <div className="pd-ba stages">
                    <div className="ba-col before"><span className="ba-label">Before</span><p>Google Sheet의 신청 정보를 보고 SSH로 서버에 접속해 컨테이너 생성과 권한 부여를 직접 수행했습니다. 실수를 막으려고 명령어를 여러 번 확인해야 했고, Sheet와 실제 서버 상태가 어긋나기도 했습니다.</p></div>
                    <div className="ba-col problem"><span className="ba-label">1단계 / Script</span><p>Docker 생성, 권한 부여 같은 반복 명령을 Script로 묶어 직접 입력을 줄였습니다. 다만 사람이 신청 정보를 보고 인자를 넘기는 이상, 잘못된 인자를 넘길 가능성은 그대로 남았습니다.</p></div>
                    <div className="ba-col after"><span className="ba-label">2단계 / Web UI</span><p>신청서에 입력한 정보가 그대로 계정 생성과 자원 할당의 입력이 되게 해, 사람이 신청 정보를 보고 인자를 옮겨 넘기는 단계를 없앴습니다. 신청 1건을 처리해 사용자에게 완료 안내를 보내기까지 약 30분 걸리던 시간이 5분 안으로 줄었습니다.</p></div>
                  </div>
                </>
              ),
            },
            {
              title: '알림 전송과 자원 정리 분리',
              content: (
                <>
                  <p className="pd-p">Slack 알림 실패가 자원 정리를 중단시키지 않도록 두 작업을 분리했습니다.</p>
                  <p className="pd-p">만료 계정과 컨테이너를 정리하는 중에 알림이 몰려 Slack Rate Limit(429)에 걸리면 정리 작업까지 멈췄습니다. 정리가 멈추면 만료된 계정과 컨테이너가 회수되지 않고 그대로 남습니다.</p>
                  <p className="pd-p">정리와 알림 전송이 한 흐름에 묶여 있어, 알림 전송 실패가 곧 정리 작업의 실패가 됐기 때문입니다. 그래서 정리 작업은 알림을 Redis 큐에 넣고 다음 정리를 이어 가고, 별도 Consumer가 큐에서 알림을 꺼내 보내도록 바꿨습니다.</p>
                  <p className="pd-p">알림은 DB 변경이 커밋된 뒤에만 큐에 넣어(<code>AFTER_COMMIT</code>), 롤백된 작업의 완료 알림이 나가지 않게 했습니다.</p>
                  <Typography.Link className="pd-link" href="https://kiritoni.tistory.com/52" target="_blank" rel="noopener">관련 글: Slack Rate Limit을 Redis 메시지 큐로 해결하기 <ExportOutlined /></Typography.Link>
                </>
              ),
            },
          ]}
        />
      </div>

      <TechBlock projectKey="gpu" />

      <div className="pd-block">
        <Typography.Link className="pd-link" href="https://kiritoni.tistory.com/50" target="_blank" rel="noopener">관련 글: 1년간 GPU 서버 관리자로 일하며 배운 것 <ExportOutlined /></Typography.Link>
      </div>
    </>
  )
}
