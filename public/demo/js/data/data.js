const spark='<svg class="spark" viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M10 1Q11 11 20 12Q11 13 10 23Q9 13 0 12Q9 11 10 1M20 0Q20 4 24 5Q20 6 20 10Q19 6 15 5Q19 4 20 0"/></svg>'
const logos=[
 '<path d="M8 13h19a5 5 0 0 1 0 10H17v9H9V18h16v-2H8Z"/><circle cx="31" cy="30" r="4" opacity=".65"/>',
 '<path d="m22 7 16 8-16 8-16-8zM6 22l5-2.5 11 5.6 11-5.6 5 2.5-16 8zM6 29l5-2.5 11 5.6 11-5.6 5 2.5-16 8z"/>',
 '<path d="M12 15h20l2 18H10z"/><path d="M17 18v-4a5 5 0 0 1 10 0v4" fill="none" stroke="white" stroke-width="3"/><circle cx="22" cy="24" r="4" fill="#c94b31"/>',
 '<path d="M11 26a9 9 0 0 1 9-9h12l-4-4m5 5-5 5M33 19a9 9 0 0 1-9 10H12l4 4m-5-5 5-5" fill="none" stroke="white" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>'
]
// All records are fictional. Each source type points to a fixed demonstration excerpt.
const samples=[
 {id:'order',name:'모아마켓',period:'2026.03–05',types:{GitHub:'PR #24',이력서:'1쪽',포트폴리오:'3쪽'},
 task:'주문 API 개발',text:'Java와 Spring Boot로 주문 REST API를 구현하고 MySQL 유니크 키로 중복을 막았다. 재현 절차를 팀 회고에서 공유했다.',
 skills:{Java:2,'Spring Boot':2,MySQL:3,'REST API':2},trait:'문제를 재현하고 원인을 공유하는 편이에요.',strength:'중복 요청을 데이터베이스 제약으로 방지한 경험',gap:'운영 환경에서 예외를 처리한 과정은 더 확인해야 해요.'},
 {id:'cache',name:'모아마켓',period:'2026.03–05',types:{이력서:'1쪽',포트폴리오:'4쪽'},team:true,
 task:'상품 조회 캐시 구현 및 성능 측정',text:'팀에서 Redis 캐시 적용 전후 동일 부하로 측정했다. 평균 응답 시간은 800ms에서 200ms로 줄었다. 개인 담당은 기재되지 않았다.',
 skills:{Redis:3},trait:'개선 전후를 측정해 판단하는 방식이 보여요.',strength:'캐시 적용 효과 비교',gap:'캐시 만료 정책의 선택 이유를 보완해 보세요.'},
 {id:'map',name:'동네지도',period:'2026.06–08',types:{이력서:'2쪽',기타:'활동 기록 1쪽'},
 task:'지도 조회 API 개발 및 사용자 피드백 검토',text:'Java와 Spring Boot로 조회 API를 개발하고 기획자와 매주 고객 의견을 검토했다.',
 skills:{Java:2,'Spring Boot':2,'협업 경험':2},trait:'다른 직군과 사용자 의견을 함께 검토하는 편이에요.',strength:'기획자와 함께 개선 과제를 찾은 경험',gap:'의견 반영 후 사용자 반응도 기록해 보세요.'},
 {id:'paper',name:'거래 데이터 연구',period:'2026.09–11',types:{논문:'5쪽 · 저자별 기여'},
 task:'데이터 전처리 및 검증',text:'제2저자 샘플 연구원은 Python으로 거래 내역을 정제하고 표본 오류를 동료와 교차 검증했다. 모델 설계는 제1저자가 담당했다.',
 skills:{Python:2},trait:'동료와 결과를 대조하며 오류를 찾는 편이에요.',strength:'거래 데이터 전처리와 검증',gap:'모델 설계는 본인 경험으로 확인되지 않아요.'},
 {id:'review',name:'책갈피',period:'2026.01–02',types:{GitHub:'PR #12',기타:'회고 2쪽'},
 task:'개발 환경 통일 및 PR 검토',text:'Docker로 개발 환경을 통일하고 PR마다 동료 한 명의 코드 리뷰를 받았다.',
 skills:{Docker:2,'코드 리뷰':2},trait:'동료와 변경 내용을 검토하는 습관이 보여요.',strength:'협업 환경 표준화',gap:'배포 자동화 경험은 확인되지 않아요.'}
]
const certificateSample={cert:'SQLD',language:'OPIc IH'}
const levels=['판단 보류','기초','활용','심화','설계 및 운영']

const firms=['플로우페이','레이어노트','오브마켓','루프모빌리티','노바웍스','브릭랩','하루티켓','핀웨이','아크클라우드','리드온']
const palette=['#3155ef','#09765f','#c94b31','#713cd1','#182555','#cb520d','#0a7891','#3051a0','#6052c0','#28664a']
const descriptions={
 Redis:'Redis 기반 캐싱 시스템 구축 경험 우대', Docker:'Docker 기반 개발 환경 구성 경험 우대',
 '코드 리뷰':'코드 리뷰를 거친 협업 경험 우대', Java:'Java 개발 경험 우대',
 '협업 경험':'기획자와 협업한 경험 우대', '성능 분석':'API 응답 시간 전후 비교 경험 우대',
 '데이터 검증':'거래 데이터 오류 검증 사례 보유자 우대'
}
const culture=[
 ['장애 재현 절차를 문서화하고 매주 팀에서 원인을 공유합니다.',['order'],'장애를 재현한 과정을 동료와 공유한 점이 비슷해요.'],
 ['PR 리뷰를 거치고 거래 데이터의 품질을 동료와 교차 검증합니다.',['review','paper'],'코드 리뷰와 동료 검증을 중시하는 팀이에요.'],
 ['성능 개선 전후를 직접 측정하고 팀과 공유합니다.',['measure'],'변경 전후의 성능을 직접 검증하는 문화예요.']
]
// 공고 단위로 원문을 보관한다. 나머지 공고의 문화 정보는 미제공 사례다.
const jobs=[
 [0,'결제 플랫폼 백엔드 개발자','서울 강남',4400,5400,3,['Java','Spring Boot','MySQL'],['Docker','Redis'],'중복 주문 방지 경험을 결제 승인 업무에 활용할 수 있어요.','결제 승인 API를 개선하고 정산 오류를 추적합니다.'],
 [1,'협업 SaaS 백엔드 엔지니어','경기 성남',4200,5000,6,['Java','REST API'],['Docker','코드 리뷰'],'동료와 코드를 검토하며 개발한 경험이 잘 맞아요.','공유 문서 접근 권한과 변경 이력 API를 설계합니다.'],
 [2,'커머스 서버 개발자','서울 마포',null,null,9,['Spring Boot','Redis'],['Redis','Docker'],'상품 조회 캐시 구현 경험을 활용할 수 있어요.','행사 기간의 상품 조회 지연을 개선합니다.','Redis를 활용한 상품 조회 성능 개선 경험 우대'],
 [3,'모빌리티 API 백엔드 개발자','경기 수원',3800,4500,12,['Java','AWS'],['Docker','협업 경험'],'지도 API를 개발한 경험을 활용할 수 있어요.','차량 예약과 지도 조회 API를 개발합니다.'],
 [4,'물류 플랫폼 개발자','서울 송파',4100,5100,14,['Java','Kafka','AWS'],['Redis','성능 분석'],'','배송 상태를 실시간으로 동기화합니다.','Redis 캐시 구축 경험 우대'],
 [5,'데이터 서비스 백엔드 개발자','서울 구로',4200,4700,16,['Python','Spark','AWS'],['Redis','데이터 검증'],'','거래 데이터 검증 자동화 시스템을 개발합니다.'],
 [6,'예매 서버 개발자','경기 성남',4000,4600,18,['Kotlin','Kafka'],['Redis'],'','좌석 예약 서비스의 트래픽을 관리합니다.'],
 [7,'정산 서비스 개발자','서울 중구',4300,5000,19,['Kotlin','SQLD'],['Redis'],'','가맹점 정산 서비스를 운영합니다.'],
 [8,'클라우드 플랫폼 개발자','경기 과천',4200,4800,20,['Go','AWS'],['Redis'],'','분산 환경에서 자원 관리 API를 만듭니다.'],
 [9,'콘텐츠 API 개발자','서울 용산',4100,4900,23,['Node.js','AWS'],['Redis'],'','구독 콘텐츠의 검색과 조회를 개선합니다.'],
 [9,'추천 서버 개발자','서울 용산',4100,4900,25,['Go','Kafka'],['Redis'],'','개인화 피드를 개발합니다.'],
 [1,'검색 서비스 개발자','서울 강서',4300,5100,-1,['Java'],['Redis'],'','검색 API를 운영합니다.'],
 [3,'배차 시스템 개발자','부산 연제',3800,4600,7,['Java'],['Redis'],'','실시간 배차 서비스를 개선합니다.'],
 [5,'데이터 플랫폼 엔지니어','서울 구로',5200,6800,8,['경력 3년 이상'],['Redis'],'','데이터 파이프라인을 운영합니다.']
].map(([firm,title,region,min,max,due,required,preferred,reason,work,redis],id)=>({
 id,firm,company:firms[firm],title,region,min,max,due,required,preferred,reason,work,
 senior:required.includes('경력 3년 이상'), culture:culture[firm],
 quote:Object.fromEntries(preferred.map(k=>[k,k==='Redis'&&redis||descriptions[k]]))
}))
const questions={
 cache:['Redis','Redis 캐시 구현 경험을 우대하는 기업이에요.','당시 어떤 역할을 담당하셨나요?'],
 map:['성능 분석','API 성능 분석 경험을 찾고 있어요.','같은 조건에서 측정한 전후 응답 시간이 있나요?'],
 paper:['데이터 검증','데이터 검증 경험을 찾고 있어요.','거래 데이터에서 어떤 오류를 발견했나요?']
}
