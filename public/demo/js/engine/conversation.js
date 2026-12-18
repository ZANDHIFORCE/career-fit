function conversationFacts(k,messages){
 const lastCorrection=messages.findLastIndex(t=>/정정|취소할|잘못 말|사실은/.test(t))
 const text=messages.slice(Math.max(0,lastCorrection)).join('\n')
 const clauses=text.split(/[.!?。,\n]|(?:했고|했지만|했는데|였고)\s+/).filter(Boolean)
 const own=clauses.filter(t=>!/(다른 사람|팀원|동료|다른 분|팀장|팀에서|팀이|팀 전체)(이|가|들|은|는|의|에서)?|하지\s*않|못했|안\s*했|안\s*해|없었|아니|않았|한 적 없|아닙|해 본 적 없|할 예정|하고 싶|기억이 안/.test(t)).join('\n')
 const unsure=/모르겠|잘 몰라|기억(이|나지)? (안|않)|건너뛰|없습니다|없어요/.test(messages.at(-1)||'')
 const measure=/측정(만|을|도|했|해|하|함)|부하 테스트|벤치마크|[Jj][Mm]eter|[Kk]6/.test(own)
 const deny=clauses.some(t=>/(구현|개발|코드 작성|캐시 작업)(은|을|한 건|한 사람은|한 것은|은요)?\s*(다른|팀원|동료|안 했|못했|않|아니|안했)|제가 (한|맡은) 게 아니/.test(t))||/측정만|테스트만|설계 논의만|코드 리뷰만/.test(own)
 const example=/예제.{0,12}(따라|그대로)|따라[서 ]|따라했|튜토리얼|실습 코드/.test(own)
 const built=/직접 (구현|개발|작성|적용)|구현(을?\s*했|해|하|함)|개발(했|해|하|함)|코드(를|도)?\s*작성|만들었|적용했|연동했|캐싱했|캐시.{0,18}(저장했|삭제했|지웠|무효화했|설정했)/.test(own)
 const build=k==='cache'&&!deny&&(built||example&&/구현|따라|실습/.test(own))&&(!/화면|프론트|로그인|다른 기능/.test(own)||/레디스|Redis|캐시/i.test(own))
 const skill=k==='cache'?'Redis':k==='paper'?'Python':/Spring Boot|스프링 부트/i.test(own)?'Spring Boot':/Java|자바/i.test(own)?'Java':null
 const method=/무효화|TTL|만료|캐시 키|키를 삭제|캐시.{0,10}(지워|지웠|삭제)|분산 락|락을|지터|인덱스|배치 처리|병렬|벡터화|자료구조|쿼리/.test(own)
 const problem=/문제|오래된|이전 값|불일치|정합성|병목|동시|지연|부하|중복|오류|누락|느려|장애/.test(own)
 const solved=/해결했|해결하였|개선했|줄였|막았|방지했|없앴|복구했|정상화|낮췄|검증했/.test(own)
 const operated=/(실서비스|운영|프로덕션|배포 후)/.test(own)&&/장애|사고|중단/.test(own)&&/설계|구조를 잡/.test(own)&&/복구했|정상화|재발.{0,5}막|장애.{0,20}해결했/.test(own)
 let level=0,reason=''
 if(skill&&(build||k!=='cache'&&built)){
  if(operated&&method&&solved){level=4;reason='구조를 설계하고 운영 장애의 원인을 찾아 대응한 경험을 설명했어요.'}
  else if(problem&&method&&solved){level=3;reason='문제의 원인과 해결에 사용한 기술, 개선 결과를 구체적으로 설명했어요.'}
  else if(example&&!/스스로|혼자서|독립적으로|직접 설계/.test(own)){level=1;reason='예제를 참고해 기능을 따라 구현한 경험을 설명했어요.'}
  else if(method||/직접|제가|스스로|혼자|코드.{0,4}작성|조회 API/.test(own)){level=2;reason='직접 맡아 구현한 기능과 기술을 적용한 업무를 설명했어요.'}
 }
 if(level===3&&skill==='Redis'&&/오래된|이전 값/.test(own)&&/무효화|삭제|지웠/.test(own))reason='캐시가 오래된 값을 반환하는 문제에 대응해 무효화 방식을 적용하고 결과를 설명했어요.'
 const assessment=level?{skill,level,reason}:null
 const common={messages:[...messages],assessment,unsure}
 if(k==='cache'){
  const part=build?(method&&/삭제|무효화|지웠/.test(own)?'상품 변경 시 캐시 무효화':method&&/만료|TTL/.test(own)?'캐시 만료 정책 구현':'캐시 코드 작성'):''
  return {...common,build,measure,part,role:build?(/함께|같이|공동/.test(own)?'공동 구현':'직접 구현'):measure?'성능 측정만':deny?'구현 미참여':'역할 미확인'}
 }
 if(k==='map'){
  return {...common,...conversationTimes(text)}
 }
 return {...common,note:!unsure&&/결측|중복|누락|오류|이상치|불일치|오타/.test(own)?own:''}
}
function conversationPrompt(k,messages){
 if(!messages.length)return interview[k].join(' ')
 const a=conversationFacts(k,messages)
 if(a.unsure)return '확인하기 어려운 내용은 비워 둘게요. 더 생각나는 부분이 있다면 말씀해 주세요.'
 if(messages.length>=4||a.assessment?.level===4)return '말씀해 주신 경험을 정리할 수 있어요. 덧붙일 내용이 없다면 대화를 마쳐 주세요.'
 if(k==='cache'&&!a.build){
  if(a.measure)return messages.length===1?'성능 측정을 맡으셨군요. 어떤 도구로 어떤 조건을 맞춰 비교하셨나요?':'측정한 경험과 구현한 경험을 구분해 둘게요. 덧붙일 내용이 없다면 대화를 마쳐 주세요.'
  if(a.role==='구현 미참여')return '구현은 담당 업무에서 제외할게요. 이 작업에서 본인이 기여한 부분이 더 있을까요?'
  return '팀에서 맡은 일 중 직접 작성한 코드나 테스트한 부분을 한 가지 설명해 주실래요?'
 }
 if(k==='map'&&a.none&&messages.length===1)return '기록이 있다면 개선 전과 후의 시간을 단위와 함께 알려 주세요. 없다면 직접 구현한 부분을 설명해 주세요.'
 if(k==='paper'&&!a.note)return '직접 확인하신 데이터 오류와 검증 과정을 한 가지 예로 들어 주실래요?'
 const tech=a.assessment?.skill||(k==='cache'?'Redis':k==='paper'?'Python':'Java 또는 Spring Boot')
 if(a.assessment?.level===3&&messages.length>=3)return '개선 방법과 결과를 확인했어요. 추가로 말씀하실 내용이 없다면 대화를 마쳐 주세요.'
 if(a.assessment?.level===3)return '개선 과정을 이해했어요. 직접 설계한 구조에서 운영 장애가 발생했다면 어떻게 복구하셨나요?'
 if(messages.length===1)return tech+' 숙련도를 판단하는 데 도움이 돼요. 예제를 참고한 부분과 직접 설계하거나 구현한 부분을 설명해 주실래요?'
 if(messages.length===2)return k==='cache'?'상품 정보가 바뀌면 이전 값이 남을 수 있어요. 어떤 문제가 있었고, 어떻게 해결하고 검증하셨나요?':'구현 중 마주친 문제의 원인을 어떻게 찾고 개선하셨나요?'
 return '실제 운영 환경에서 직접 설계한 부분과 장애에 대응한 경험이 있나요? 없다면 여기서 마쳐도 돼요.'
}

function conversationTimes(text){
 const times=[...text.matchAll(/(-?\d+(?:\.\d+)?)\s*(ms|밀리초|초|s)/gi)]
 const [before,after]=times.slice(-2).map(m=>Number(m[1])*(/^(s|초)$/i.test(m[2])?1000:1))
 const valid=[before,after].every(v=>v>=0.01&&v<=86400000)&&!/측정.{0,8}(없|안 |못)|기록.{0,4}없/.test(text)
 return valid?{before,after}:{none:true}
}
