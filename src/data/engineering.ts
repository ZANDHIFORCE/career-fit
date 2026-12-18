import screens from './screens.json'
import schema from './schema.json'

type Diagram = {
 id: string
 title: string
 summary: string
 screen: string
 table: keyof typeof schema.names
}

const diagrams: Diagram[] = [
 {id:'ARC-01',title:'전체 시스템 구조',screen:'home',table:'user_profile',
  summary:'Vue에서 들어온 요청을 Spring Boot 앱 하나가 처리합니다. 프로필과 공고 정보는 MySQL에, 원본 자료는 별도 비공개 저장소에 둡니다. 분석과 수집, 알림은 서버에서 외부 서비스와 연결합니다.'},
 {id:'ARC-02',title:'내부 모듈과 데이터 소유권',screen:'my1',table:'project_task',
  summary:'같은 데이터베이스를 사용해도 데이터를 변경하는 모듈은 구분합니다. 예를 들어 저장 모듈은 북마크를 해제하고 알림 모듈에 예약 취소를 요청합니다. 발송 직전에는 최신 조건을 다시 확인합니다.'},
 {id:'ARC-03',title:'자료 분석과 근거의 흐름',screen:'result',table:'analysis_input',
  summary:'입력별로 기존 추출 결과와 대조해 바뀐 자료만 분석합니다. 원문 위치와 수치를 검증하고 모든 입력이 유효할 때 결과를 게시합니다. 한 건이 실패해도 이미 검증한 추출 결과는 재사용합니다.'},
 {id:'ARC-04',title:'검토본과 적용본의 전환',screen:'review',table:'profile_review',
  summary:'검토본이 열려 있으면 대화와 MY의 변경을 그곳에 모읍니다. 검토본이 없는 홈 대화만 종료와 함께 적용할 수 있습니다. 원본 자료를 삭제하면 검토본과 적용본 양쪽의 근거를 바로 다시 확인합니다.'},
 {id:'ARC-05',title:'맞춤 추천의 네 단계',screen:'proof',table:'condition_result',
  summary:'서버가 모집 상태와 희망 조건, 필수조건을 차례로 검사합니다. 정량 비교로 후보를 좁힌 뒤 직무와 문화 근거를 검토해 최대 3건을 게시합니다. 문화 자료가 부족하다는 이유로 순위를 낮추지 않습니다.'},
 {id:'ARC-06',title:'기업과 공고 데이터 수집',screen:'company',table:'collection_batch',
  summary:'제공처별로 수집 작업을 분리하고 기업 식별자를 확인합니다. 이름이 같은 기업을 구분할 수 없다면 연결을 보류합니다. 공시 자료와 문화 정보의 출처를 따로 관리합니다.'},
 {id:'ARC-07',title:'결과 재사용과 무효화',screen:'delta',table:'recommendation_run',
  summary:'홈을 다시 열 때는 기존 결과의 유효성을 확인합니다. 새 공고가 이전 비교 목록에서 빠지지 않도록 현재 모집 집합도 대조합니다. 계산 중 입력이 바뀌면 가장 최근 버전을 기준으로 다시 계산합니다.'},
 {id:'ARC-08',title:'인증과 계정 종료',screen:'exit',table:'app_user',
  summary:'비회원에게는 공고의 공개 정보만 제공합니다. 로그아웃하면 현재 세션을 종료하고, 탈퇴를 확정하면 모든 세션을 차단합니다. 외부 자료 정리가 지연돼도 계정 접근은 다시 허용하지 않습니다.'},
 {id:'ARC-09',title:'동의부터 발송 결과까지',screen:'channel',table:'kakao_delivery',
  summary:'알림 대상과 유형별 동의, 공고 상태를 확인한 뒤 한 작업만 발송합니다. 마감까지 24시간이 남지 않았다면 저장 직후 한 번 예약합니다. 접수 여부를 모르면 먼저 발송 이력과 대조합니다.'},
 {id:'UX-01',title:'정보 구조와 진입 권한',screen:'anonymous',table:'app_user',
  summary:'16개 화면의 접근 범위를 공개 탐색, 홈, 분석, 마이페이지로 나눴습니다. 공고 상세의 개인 비교는 로그인 후에 열리며 도면 번호는 화면설계서의 쪽 번호입니다.'},
 {id:'UX-02',title:'첫 방문에서 추천까지',screen:'start',table:'user_skill',
  summary:'공고를 먼저 살펴보거나, 자료를 분석하거나, 개인 업무를 직접 입력할 수 있습니다. 분석 이력이 없어도 실제 사용 기술과 업무를 확인하면 같은 추천 절차로 이어집니다.'},
 {id:'UX-03',title:'이동과 원래 위치로 복귀',screen:'intent',table:'saved_posting',
  summary:'로그인과 저장, 추천 근거 열람, 업무 편집, 답변 정정 뒤 돌아갈 위치를 구분합니다. 세션이 만료되면 개인 표시를 지우고 원래 공고가 사라졌다면 공개 목록으로 돌아갑니다.'},
 {id:'UX-04',title:'저장 위치와 되돌리기',screen:'erase',table:'project_skill',
  summary:'검토 중인 변경은 홈에 바로 반영하지 않습니다. 마지막 업무를 삭제할 때는 프로젝트도 삭제할지 확인합니다. 취소하면 편집하던 위치로 돌아가고, 확정하면 남은 기술과 추가 질문을 다시 확인합니다.'},
 {id:'SEQ-01',title:'자료에서 검토본까지',screen:'analysis',table:'analysis_run',
  summary:'자료 등록, 분석 요청, 실행 상태 조회, 검토본 생성을 순서대로 보여 줍니다. 외부 분석을 기다리는 동안에는 데이터베이스 잠금을 풀고 결과를 받으면 입력 버전을 다시 확인합니다.'},
 {id:'SEQ-02',title:'검토본 저장과 동시 수정 복구',screen:'conflict',table:'profile_review',
  summary:'제출한 버전이 최신값과 다르면 저장을 멈추고 두 값을 비교합니다. 결과를 알 수 없을 때는 같은 요청으로 처리 여부를 확인합니다. 저장이 끝난 뒤 추천만 실패했다면 계산만 재시도합니다.'},
 {id:'SEQ-03',title:'직접 입력한 경험으로 추천받기',screen:'duty',table:'project_skill',
  summary:'분석 이력이 없는 회원이 MY에 개인 업무를 저장하는 사례입니다. 프로필과 최신 공고를 비교해 필수조건을 모두 통과한 결과에만 추천 근거와 순위를 붙입니다.'},
 {id:'STATE-01',title:'분석 실행의 상태 전이',screen:'cancel',table:'analysis_run',
  summary:'실행 번호별로 성공, 실패, 취소 중 하나만 확정합니다. 분석 성공과 프로필 적용은 별개입니다. 자료 삭제나 탈퇴 뒤에 도착한 응답으로 후보를 복원하지 않습니다.'},
 {id:'STATE-02',title:'대화 종료와 검토본의 수명',screen:'summary',table:'chat_session',
  summary:'대화를 끝내도 검토본은 적용하거나 폐기하거나 근거가 사라질 때까지 남습니다. 종료 후 정정에는 구조화한 사실과 새 답변을 사용합니다.'},
 {id:'DATA-01',title:'입력부터 파기까지 남는 정보',screen:'remove',table:'fact_evidence',
  summary:'원본, 검토본, 적용 사실, 파생 결과를 구분합니다. 기술 연결 해제와 보유 기술 삭제, 원본 자료 삭제, 회원 탈퇴는 각각 영향 범위가 달라 삭제 직전에 소유권과 버전을 다시 확인합니다.'}
]

const labels:Record<string,string>={ARC:'아키텍처',UX:'사용자 흐름',SEQ:'처리 순서',STATE:'상태 전이',DATA:'데이터 수명'}
export const groups=Object.values(labels)
export const figures=diagrams.map((d,i)=>{
 const screen=screens.find(s=>s.key===d.screen)
 if(!screen||!schema.names[d.table])throw Error(d.id+' 연결 대상 확인')
 const isArc=d.id.startsWith('ARC-')
 return {...d,slug:d.id.toLowerCase(),group:labels[d.id.split('-')[0]],screenLabel:screen.page+' · '+screen.name,
  tableLabel:schema.names[d.table],pdf:(isArc?'architecture':'flows')+'.pdf#page='+(isArc?i+1:i-8)}
})
