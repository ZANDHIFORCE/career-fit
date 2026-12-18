// The analysis workspace edits a draft. The home coach keeps its immediate-apply flow.
let chatEdit=null
function ensureDraft(){
 if(!state.draft){
  state.draft=clone(state.live)
  state.undo=null
 }
 return state.draft
}
const collaborationSkills=new Set(['협업 경험','코드 리뷰'])
const levelGuide=[
 '사용 경험은 남기고 숙련도 판단을 미뤄요.',
 '개념을 이해하고 예제를 따라 구현해요.',
 '필요한 기능을 직접 구현하거나 도구를 업무에 적용해요.',
 '기술의 원리를 이용해 구조나 성능 문제를 개선해요.',
 '구조를 설계하고 실제 운영 문제를 해결해요.'
]
// These explanations describe the preset examples, never infer a score from the number of projects.
const exampleReasons={
 order:{
  Java:'Java로 주문 API를 구현했어요.',
  'Spring Boot':'Spring Boot로 주문 요청을 처리하는 REST API를 만들었어요.',
  'REST API':'주문 기능을 REST API로 직접 구현했어요.',
  MySQL:'중복 주문을 막기 위해 MySQL의 유니크 키 제약을 적용했어요. 데이터베이스 구조로 중복 문제를 해결한 사례예요.'
 },
 map:{Java:'Java로 지도 조회 API를 구현했어요.','Spring Boot':'Spring Boot를 지도 조회 API 개발에 사용했어요.'},
 review:{Docker:'Docker를 적용해 팀의 개발 환경을 통일했어요.'},
 paper:{Python:'Python으로 거래 내역을 정제하고 표본 오류를 검증했어요.'}
}
function workList(p){
 return projectGroups(p,(x,on)=>{
   const a=p.answers[x.id]
   const unknown=x.team&&(!a||a.skip||a.role==='역할 미확인'||(a.role==='공동 구현'&&!a.part))
   const ask=on&&questions[x.id]&&(!a||a.skip||unknown)
   const description=x.team?'팀 평균 응답 시간 800ms → 200ms · 75% 단축':x.manual?'':x.text.split('. ')[0].replace(/\.$/,'')+'.'
   return `${on&&unknown?'<small class="excluded">내 역할 미확인</small>':''}
    ${taskTags(p,x)}
    ${description?'<p>'+esc(description)+'</p>':''}
    ${a&&!a.skip?`<p>내 답변 · ${esc(answerText(a))} ${on&&!ask?btn('chatAt','답변 수정',x.id):''}</p>`:''}
    <details class="workSource"><summary>원문과 출처</summary>${cite(p,x)}
    ${btn('removeTask','업무 삭제',x.id,'danger')}</details>
    ${ask?btn('chatAt',`<span>${spark} AI 추가 질문</span><strong>${esc(interview[x.id][1])}</strong><span>${a?.skip?'다시 답하기':'답하기'} ${arrow}</span>`,x.id,'taskQuestion'):''}
   `
 },'직접 맡은 업무를 추가해 주세요.')
}
function levelEvidence(p,k,v){
 const reasons=v.refs.filter(x=>!x.manual&&!x.team&&x.skills[k]===v.base).map(x=>exampleReasons[x.id]?.[k]).filter(Boolean)
 const explanation=v.conversation?esc(v.conversation.reason):reasons.length===2&&['Java','Spring Boot'].includes(k)
  ?k+'로 모아마켓의 주문 API와 동네지도의 조회 API를 구현했어요.'
  :reasons.join(' ')
 const decision=v.edited?`직접 선택한 단계 · ${levels[v.level]}`:v.conversation?`AI 대화 판정 · ${levels[v.base]}`:v.base?`예시 판정 · ${levels[v.base]}`:'판단 보류'
 const reason=v.base?`${v.edited?'처음 제안된 단계는 '+levels[v.base]+'예요. ':''}${explanation}${v.base===2?' 이 기술로 구조를 개선하거나 운영 문제를 해결한 기록은 아직 없어요.':''}`:
  '사용 경험은 확인했어요. 어떤 문제를 어떻게 해결했는지 정보가 더 필요해요.'
 return `<div class="reasonBody">
  ${v.stale?'<p>연결된 업무가 달라져 이전 수정값을 제외했어요.</p>':''}
  <strong>${decision}</strong><p>${levelGuide[v.level]}</p>
  <p>${reason}</p>
  ${v.refs.map(x=>`<div class="reference"><strong>${esc(x.name)}</strong> · ${esc(p.tasks[x.id]?.task||(x.team?'상품 조회 캐시 개선':x.task))}
   ${!Object.hasOwn(x.skills,k)?'<p>직접 추가한 기술이에요. 원문은 업무의 출처예요.</p>':''}
   ${cite(p,x)}${p.answers[x.id]?.messages?.map(m=>'<p>내 답변 · '+esc(m)+'</p>').join('')||(p.answers[x.id]?'내 답변 · '+esc(answerText(p.answers[x.id])):'')}</div>`).join('')}
 </div>`
}
function levelsList(p){
 const items=[...evidence(p).skills]
 const technical=items.filter(([k])=>!collaborationSkills.has(k))
 const other=items.filter(([k])=>collaborationSkills.has(k))
 const scale=technical.map(([k,v])=>`<div class="ability">
 <div class="spread"><strong>${esc(k)}</strong><span class="currentLevel">${v.edited?'<small>직접 수정</small> ':''}${levels[v.level]}</span></div>
 <div class="scale" role="group" aria-label="${esc(k)} 숙련도">${[1,2,3,4].map(i=>`<button type="button" data-do="level" data-id="${esc(k)}" data-value="${i}" class="${i<=v.level?'filled':''}" aria-pressed="${v.level===i}" aria-label="${esc(k)} ${levels[i]}" title="${levels[i]} · ${levelGuide[i]}"></button>`).join('')}</div>
 <div class="spread skillMeta"><span>${v.names.length}개 프로젝트 · ${esc(v.names.join(', '))}</span>
 <button type="button" data-do="level" data-id="${esc(k)}" data-value="0" aria-label="${esc(k)} 판단 보류" aria-pressed="${!v.level}">판단 보류</button></div>
 <details class="levelReason"><summary>${v.stale?'근거 변경 · 재확인':'판단 근거 보기'}</summary>${levelEvidence(p,k,v)}</details></div>`).join('')
 return `<div class="abilityList">${scale||'<p>업무에 사용한 기술을 추가하면 여기에 표시돼요.</p>'}
 ${other.length?`<section class="collaboration"><h3>협업 경험</h3>
 ${other.map(([k,v])=>`<details><summary>${k==='협업 경험'?'직군 간 협업':esc(k)} · ${esc(v.names.join(', '))}</summary>${v.refs.map(x=>cite(p,x)).join('')}</details>`).join('')}</section>`:''}</div>`
}
function skillHeading(){
 return `<div class="spread"><h3>기술별 숙련도</h3>${btn('guide','단계 기준 ⓘ')}</div>
 <p class="sub">막대를 눌러 단계를 바꾸세요. 보류해도 사용 기록은 남아요.</p>`
}
function showLevelGuide(){
 modal('숙련도 판단 기준',`<p>이 데모는 예시 업무에 정해 둔 단계를 보여 줘요. 프로젝트 수로 등급을 올리지 않아요.</p>
 ${[1,2,3,4,0].map(i=>`<div class="guideRow"><strong>${levels[i]}</strong><span>${levelGuide[i]}</span></div>`).join('')}
 <div class="foot">${primary('close','확인')}</div>`)
}
function resumeView(p){
 const ev=evidence(p),tasks=active(p),left=pending().length,cache=tasks.find(x=>x.team)
 const direct=state.draft?btn('summary','변경 사항 확인'):btn('home','홈으로')
 const actions=left?direct+primary('step','추가 질문 '+left+'개 답하기 '+arrow,2):
  btn('step','내 답변 보기',2)+(state.draft?primary('summary','변경 사항 확인 '+arrow):btn('home','홈으로'))
 const traits=ev.rows.filter(x=>!x.manual&&(!x.team||p.answers.cache?.measure))
 return `<article class="sheet resume">
 <div class="spread introReview"><div><h2>${esc(p.name)+'님의 역량 분석 결과'}</h2>
 <div class="statsLine metrics">자료 ${p.docs.length}건　·　프로젝트 ${unique(tasks.map(x=>x.name)).length}개　·　사용 기술 ${[...ev.skills.keys()].filter(k=>!collaborationSkills.has(k)).length}개</div></div>
 <div class="reviewActions">${actions}</div></div>
 <div class="noticeReview"><span>${spark} 기술 태그와 숙련도를 바로 수정하세요. 최종 반영 전까지 홈 추천은 유지돼요.</span>${btn('preview','추천 미리보기')}</div>
 <div class="resumeJump"><button type="button" class="link" data-do="toSkills">기술별 숙련도 보기 ↓</button></div><div class="resumeGrid">
 <section><div class="spread"><h3>프로젝트별 담당 업무</h3>${btn('project','+ 프로젝트 추가')}</div>
 <p class="sub">업무명을 눌러 내용과 추천 포함 여부를 수정하세요.</p>${workList(p)}</section>
 <section id="skills">${skillHeading()}${levelsList(p)}</section>
 </div>
 <div class="extraReview"><div class="spread"><h3>희망 조건</h3>${btn('preferences','수정')}</div>
 <p>${esc(p.role)} · ${p.years?'경력 '+p.years+'년':'신입'} · ${esc(p.regions.join(', '))} · ${p.min?p.min.toLocaleString()+'만 원 이상':'연봉 무관'}</p>
 <div class="recordGrid">${credentials(p,true)}</div></div>
 <div class="extraReview"><h3>정량 성과</h3>
 ${cache?`<p>모아마켓 · 팀 평균 응답 시간 800ms → 200ms <b>75% 감소</b></p><details><summary>계산식과 원문</summary>(800 − 200) ÷ 800 × 100 = 75% · 개인 기여율로 환산하지 않아요.${cite(p,cache)}</details>`:''}
 ${p.answers.map?.before?'<p>동네지도 · 내 답변 '+esc(answerText(p.answers.map))+'</p>':''}
 ${!cache&&!p.answers.map?.before?'<p>비교 가능한 측정 기록이 없어요.</p>':''}</div>
 <div class="extraReview"><h3>AI 해석 · 업무 성향과 강점</h3>${traits.map(x=>`<p><strong>${x.name}</strong> · ${x.trait}</p><small>강점 · ${x.strength}<br>보완점 · ${x.gap}</small><details><summary>원문과 출처</summary>${cite(p,x)}</details>`).join('')||'<p>판단할 근거가 부족해요.</p>'}</div>
 <div class="bar-actions">${btn('step','자료 관리',0)}${state.draft?btn('discard','검토본 폐기'):''}<div class="reviewActions">${actions}</div></div></article>`
}
function preferences(){
 const temp=clone(current())
 modal('희망 조건 수정',basics(temp).split('<div class="section">')[0]+primary('savePrefs','검토본에 저장'))
 bindBasics(temp)
}
function savePreferences(){
 if(!validBasics())return
 const p=ensureDraft()
 for(const k of ['name','role','min','years']){
  const el=$('#basics [name='+k+']')
  p[k]=el.type==='number'?+el.value:el.value.trim()
 }
 p.includeUnknown=$('#basics [name=includeUnknown]').checked
 p.regions=Array.from(document.querySelectorAll('#basics [name=regions]:checked'),e=>e.value)
 closeModal();dialog.innerHTML='';updateEditor()
}
const interview={
 cache:['팀에서 Redis 캐시를 적용한 뒤 응답 시간이 800ms에서 200ms로 줄었어요. 자료에는 팀 성과만 나와 있어요.','그때 직접 맡은 일은 무엇인가요?'],
 map:['지도 조회 API를 개발하셨네요. 응답 속도가 어떻게 바뀌었는지도 확인하고 싶어요.','같은 조건에서 측정한 전후 응답 시간이 있나요?'],
 paper:['거래 데이터를 정제하고 표본 오류를 교차 검증하셨네요.','직접 발견한 오류 한 가지를 설명해 주실래요?']
}
function chatView(p){
 const keys=available(p),k=keys.includes(chatEdit)?chatEdit:pending()[0]
 if(!k)return summaryView(p,true)
 return `<article class="sheet interview">
 <div class="spread"><h2>AI 추가 질문</h2><small>${keys.length-pending().length} / ${keys.length}개 경험 확인</small></div>
 ${conversationForm(k)}
 <div class="bar-actions">${btn('step','← 분석 결과',1)}${pending().length?btn('skipAll','남은 질문 건너뛰기 →'):btn('summary','변경 사항 보기 →')}</div></article>`
}
function saveChat(k,a){
 const p=ensureDraft()
 writeAnswer(p,k,a)
 goStep(a.skip?2:3)
}
function bindReview(){
 if(page!=='analysis')return
 bindTags()
 const form=$('main #question')
 if(form)bindConversation(form)
}
