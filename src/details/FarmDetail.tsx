import { ExportOutlined } from '@ant-design/icons'
import { Typography } from 'antd'
import WorkParts from '../components/WorkParts'
import ProjectMeta from './ProjectMeta'
import TechBlock from './TechBlock'

export default function FarmDetail() {
  return (
    <>
      <p className="pd-catch">동아리 공식 홈페이지와 회원 커뮤니티의 AWS 인프라 운영</p>
      <ProjectMeta projectKey="farm" facts={['2025.01 – 2026.02 (1년)', '동아리']} />

      <div className="pd-block">
        <h4>개요</h4>
        <p className="pd-p">디자이너, 프론트엔드, 백엔드, 게임 개발자 약 20명의 팀을 이끌고 인프라를 맡아, 동국대 소프트웨어 동아리 Farm System의 홈페이지를 운영했습니다. 신입 부원 지원서 접수와 회원 커뮤니티(파밍로그)를 제공했고, 170명 이상의 회원이 사용했습니다.</p>
      </div>

      <div className="pd-block">
        <h4>진행한 일</h4>
        <WorkParts
          parts={[
            {
              title: '해외 비정상 트래픽 차단',
              content: (
                <>
                  <p className="pd-p">서비스를 멈추지 않고, 접속 국가를 제한해 해외에서 들어오는 비정상 트래픽을 차단했습니다.</p>
                  <p className="pd-p">Google Analytics와 MS Clarity로 모니터링하던 중 해외 비정상 트래픽을 발견했습니다. 회원이 실제로 이용 중인 서비스라 운영을 멈추고 대응할 수는 없었습니다.</p>
                  <p className="pd-p">이 서비스의 이용자는 Farm System 회원과 신규 지원자로 한정됩니다. 그래서 ALB에 AWS WAF를 적용해 한국에서 오는 접속만 허용했고, 비정상 트래픽 14,000건을 차단했습니다.</p>
                </>
              ),
            },
            {
              title: '암호화된 RDS의 계정 간 이전',
              content: (
                <>
                  <p className="pd-p">교내 SW교육원 요청으로 암호화된 RDS를 연계 회사의 AWS 계정으로 이전했습니다.</p>
                  <p className="pd-p">스냅샷을 공유했지만, AWS 관리형 KMS 키로 암호화되어 있어 새 계정에서 복원할 수 없었습니다. AWS 관리형 키는 키 정책을 바꿀 수 없어 다른 계정에 사용 권한을 줄 수 없습니다.</p>
                  <p className="pd-p">그래서 고객 관리형 KMS 키로 암호화한 스냅샷 복사본을 만들고, 그 키의 정책에 새 계정의 사용 권한을 준 뒤 스냅샷을 공유했습니다. 새 계정에서는 공유받은 스냅샷을 복사해 RDS를 복원했습니다.</p>
                  <Typography.Link className="pd-link" href="https://kiritoni.tistory.com/49" target="_blank" rel="noopener">관련 글: 암호화된 RDS를 다른 계정으로 이전하기 <ExportOutlined /></Typography.Link>
                </>
              ),
            },
          ]}
        />
      </div>

      <TechBlock projectKey="farm" />
    </>
  )
}
