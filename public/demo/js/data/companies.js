const issueSummaries=["익일 정산이 국내 전 가맹점으로 확대됐어요.","기업용 부서별 권한 관리가 출시됐어요.","판매자 80곳을 대상으로 재고 도구를 시범 운영했어요."]
const reports=['2026.11.13','2026.11.10','2026.11.12']
const catalogDetails=[
 ['플로우페이','결제 플랫폼 백엔드 개발자','서울 강남구','신입',4400,5400,3,'Java|Spring Boot|MySQL','Redis|Kafka',
 '중복 주문을 막은 경험이 결제 안정화 업무와 맞닿아 있어요.',
 '간편결제와 정산 서비스를 운영하는 핀테크 기업','결제 요청이 여러 번 들어와도 한 번만 처리되도록 승인 API를 개선하고, 정산 데이터 불일치를 추적합니다.',
 '실패에서 배운 내용을 팀의 지식으로 바꾸는 사람','장애가 나면 담당자가 재현 절차를 정리하고, 매주 금요일 팀에서 원인과 후속 조치를 검토합니다.',0,
 '문제를 재현하고 기록해 동료와 해결하는 방식이 잘 맞아 보여요.','실제 결제 장애 대응과 야간 당직은 경험 여부를 더 확인해야 해요.',
 ['가맹점 정산 주기 단축','2026.09.02','2026.10.30','일부 가맹점에 적용하던 익일 정산을 국내 전 가맹점에 확대했습니다.','정산 대상이 늘면서 거래 누락과 중복을 점검하는 일이 더 중요해졌을 수 있어요.'],'중복 요청이나 데이터 불일치를 해결한 경험을 설명해 주세요.'],
 ['레이어노트','협업 SaaS 백엔드 엔지니어','경기 성남시','신입·경력',4200,5000,6,'Java|REST API','Docker|코드 리뷰',
 'PR마다 리뷰를 주고받은 경험이 이 팀의 개발 방식과 비슷해요.',
 '팀 문서와 프로젝트 관리 도구를 만드는 기업','공유 문서의 읽기·쓰기 권한을 설계하고 문서 변경 이력을 관리하는 API를 만듭니다.',
 '동료의 피드백을 기꺼이 받아들이는 사람','모든 변경은 동료 리뷰 후 배포하며 설계 배경을 PR에 남깁니다.',1,
 '작은 변경에도 리뷰를 받는 습관이 팀의 배포 절차와 잘 어울려요.','설계 의도를 글로 설명한 사례도 준비해 보세요.',
 ['기업용 접근 권한 기능 출시','2026.08.19',null,'기업 고객을 위한 부서별 권한 관리 기능을 출시했습니다.','공고에 언급된 권한 API와 직접 관련된 제품 변화예요.']],
 ['오브마켓','커머스 서버 개발자','서울 마포구','신입',null,null,9,'Spring Boot|Redis','MySQL|AWS',
 '캐시 적용 전후를 비교한 경험을 상품 조회 최적화에 살릴 수 있어요.',
 '지역 브랜드를 연결하는 온라인 마켓','상품 목록의 조회 지연을 줄이고 프로모션 기간의 트래픽을 관리합니다.',
 '측정 결과로 개선을 제안하는 사람','기능 개선 전후에 같은 지표를 측정하고 팀에 공유합니다.',1,
 '캐시 성능을 직접 비교한 경험은 수치로 개선을 검토하는 문화와 연결돼요.','대규모 트래픽을 다뤘는지는 확인되지 않아요.',
 ['판매자 전용 도구 시범 운영','2026.07.01','2026.09.30','판매자 80곳이 재고 관리 도구 시범 운영에 참여했습니다.','재고 정보가 상품 조회에 반영되는 과정을 면접에서 물어볼 수 있어요.']],
 ['루프모빌리티','모빌리티 API 백엔드 개발자','경기 수원시','신입',3800,4500,12,'Java|협업 경험','Docker|Kubernetes',
 '기획자와 사용자 피드백을 API에 반영한 경험을 활용할 수 있어요.',
 '지역 이동과 차량 예약 서비스를 운영하는 기업','차량 예약 API를 만들고 운영팀과 예약 실패 원인을 분석합니다.',
 '직군의 경계를 넘어 소통하는 사람','개발자와 운영 담당자가 매주 고객 문의를 함께 읽고 다음 개선 과제를 정합니다.',2,
 '사용자 의견을 주기적으로 검토해 개발에 반영하는 방식이 비슷해요.','연봉 하한이 희망 금액보다 낮아 제안 조건을 확인해야 해요.',null],
 ['핀브릿지','금융 데이터 백엔드 엔지니어','서울 영등포구','신입·경력',4600,5500,17,'Python|REST API|SQLD','MySQL',
 '상점 데이터 정제와 주문 API 경험을 거래 내역 표준화에 활용할 수 있어요.',
 '금융 데이터 연동 솔루션을 개발하는 기업','제휴사의 거래 내역을 표준화하고 고객사에 제공할 조회 API를 설계합니다.',null,null,2,null,null,null],
 ['온다랩','데이터 엔지니어','부산 해운대구','경력 3년 이상',5000,6600,4,'Python|경력 3년 이상','Airflow|Docker','',
 '유통 데이터 분석 솔루션 기업','매장별 거래 데이터를 통합하고 배치 작업의 실패를 추적합니다.',null,null,2,null,null,null],
 ['스튜디오 포어','프론트엔드 개발자','서울 성동구','신입',4000,4800,8,'React|TypeScript','코드 리뷰','','디지털 디자인 도구를 만드는 기업','브라우저 기반 편집기의 공통 컴포넌트를 만듭니다.','작업을 동료에게 공개하고 함께 다듬는 사람','작업 중인 화면을 공개하고 서로 피드백을 남깁니다.',1,'PR을 통해 피드백을 주고받은 경험과 공통점이 있어요.','프론트엔드 구현 경험은 별도 확인이 필요해요.',null],
 ['데이클라우드','클라우드 백엔드 엔지니어','대전 유성구','경력 2년 이상',null,null,null,'Java|경력 2년 이상','AWS|Docker','','클라우드 운영 자동화 기업','고객별 인프라 사용량을 집계하는 서버를 개발합니다.',null,null,0,null,null,null]
].map(([company,title,region,career,min,max,days,req,plus,reason,about,work,talent,culture,p,fit,caution,issue,question],id)=>{
 const required=req.split('|'),preferred=plus.split('|')
 return {issueSummary:issueSummaries[id],notice:['','','연봉 협의','희망 연봉 확인','SQLD 미확인'][id],published:reports[id],id,company,title,region,career,min,max,days,required,preferred,reason,about,work,talent,culture,p,fit,caution,issue,question,
 role:id===5?'데이터':id===6?'프론트엔드':'백엔드',skills:[...required,...preferred].filter(t=>!t.includes('경력')).slice(0,4),
 salary:min?min.toLocaleString('ko-KR')+'~'+max.toLocaleString('ko-KR')+'만원':'연봉 협의',due:days?'D-'+days:'상시'}
})


// 05-B owns shared job conditions. The earlier catalog supplies disclosures and additional roles.
for(const d of catalogDetails){
 let j=jobs.find(item=>item.title===d.title && item.company===d.company)
 if(!j){
  const firm=firms.push(d.company)-1
  palette.push(['#185694','#24556d','#8848b7','#296b74'][firm-10])
  j={id:jobs.length,firm,company:d.company,title:d.title,region:d.region,min:d.min,max:d.max,
     due:d.days,required:d.required,preferred:d.preferred,work:d.work,reason:'',
     culture:d.culture?[d.culture,['review'],d.fit]:null}
  jobs.push(j)
 }
 const {career,role,about,talent,issue,issueSummary,published,question,caution}=d
 Object.assign(j,{career,role,about,talent,issue,issueSummary,published,question,caution})
}
for(const j of jobs){
 j.role??=j.id===13?'데이터':'백엔드'
 j.career??=j.required.find(t=>t.startsWith('경력'))||'신입'
 j.quote??={}
 for(const t of j.preferred)j.quote[t]??=descriptions[t]||t+' 사용 경험 우대'
 j.postedDays=[3,2,1,5,7,2,3,4,6,1,0,24,5,6,2,7,1,12][j.id]
}
const rolesList=['백엔드','데이터','프론트엔드']
const regionsList=[...new Set(jobs.map(j=>j.region.split(' ')[0]))]
const skillNames=[...new Set(jobs.flatMap(j=>j.required.concat(j.preferred)))]
const unique=xs=>[...new Set(xs)]
const skillList=text=>unique(text.split(/[,，]/).map(x=>x.trim()).filter(Boolean).map(x=>skillNames.find(k=>k.toLowerCase()===x.toLowerCase())||x))

