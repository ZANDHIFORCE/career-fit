function available(p=current()){
 return evidence(p).rows.map(x=>x.id).filter(k=>questions[k])
}
const pending=()=>available().filter(k=>!current().answers[k])
function hero(){
 const p=current()
 const k=pending().find(id=>opportunity(id,p).list.length)
 const label=`<div class="eyebrow">${spark} AI 커리어 코치</div>`
 if(!active(p).length)return '<section class="hero">'+label+'<h2>내 경험에 맞는 공고를 찾아보세요.</h2><div class="heroend">'+btn('trySample','예시로 시작')+primary('step','자료 등록하기 →',0)+'</div></section>'
 if(!k)return `<section class="hero">${label}<h2>${pending().length?'희망 조건에 맞는 추가 기회가 없어요.':'지금은 추가로 확인할 경험이 없어요.'}</h2>
 <button class="primary" data-do="step" data-id="1">분석 결과 보기 →</button></section>`
 const {firms:ids}=opportunity(k,current())
 return `<section class="hero">${label}<h2>${sample(k).name} 프로젝트에서<br><b>${ids.length}개 기업</b>이 우대하는 ${k==='cache'?'기술':'경험'}을 발견했어요.</h2>
 <div class="heroend"><div class="faces">${ids.slice(0,3).map(logo).join('')}${ids.length>3?'외 '+(ids.length-3)+'곳':firms[ids[0]]}</div>
 <button class="primary" data-do="ask" data-id="${k}">${k==='cache'?'어떤 기술인가요?':'어떤 경험인가요?'} ${arrow}</button></div></section>`
}
function answerText(a){
 if(!a)return '미확인'
 if(a.none)return '측정 기록 없음'
 if(a.skip)return '건너뜀'
 if(a.messages&&a.role)return [a.role,a.part].filter(Boolean).join(' · ')
 if(a.messages&&!a.before)return a.note||'추가 확인 필요'
 if(a.before)return `${a.before}ms → ${a.after}ms · 계산 결과 ${rateText(a)}`
 return [a.role,a.part,a.note].filter(Boolean).join(' · ')
}
let coachDraft=null
function ask(k){
 const [skill]=questions[k],{list,firms:ids,unlocked}=opportunity(k,current())
 const resume=coachDraft
 coachDraft=null
 const opportunityRow=j=>`<button type="button" class="quote" data-do="fromCoach" data-id="${j.id}" data-key="${k}">${logo(j.firm)}<span><strong>${j.company}</strong><br>“${j.quote[skill]}”</span>${arrow}</button>`
 modal('AI 커리어 코치',`<div class="coachContext"><small>모집 중 · 희망 조건에 맞는 ${ids.length}개 기업 · 공고 ${list.length}건</small>
 ${unlocked.length?`<p>${skill} 구현 경험을 확인하면 ${unlocked.map(j=>j.company).join(', ')}의 필수조건을 모두 충족해요.</p>`:''}
 ${list.slice(0,1).map(opportunityRow).join('')}
 ${list.length>1?`<details><summary>관련 공고 ${list.length-1}건 더 보기</summary>${list.slice(1).map(opportunityRow).join('')}</details>`:''}</div>
 ${conversationForm(k,true)}`)
 bindConversation(dialog.querySelector('#question'),true,resume)
}
function conversationForm(k,home=false){
 return `<form id="question" data-key="${k}">
 <div class="thread" role="log" aria-live="polite" aria-label="AI와 나눈 대화"></div>
 <button type="button" class="exampleAnswer">예시 답변 넣기</button><div class="composer"><textarea rows="2" maxlength="1500" aria-label="메시지" placeholder="가상의 경험으로 답해주세요."></textarea><button type="submit" class="primary" disabled>전송 ↑</button></div>
 <div class="chatTools"><small>Enter 전송 · Shift + Enter 줄바꿈</small>
 <div>${btn(home?'skip':'chatSkip',current().answers[k]?'수정 취소':'건너뛰기',k)}<button type="button" class="finish" disabled>대화 마치기</button></div></div>
 <small class="chatHint">${home&&!state.draft?'대화를 마치면 확인된 내용을 바로 반영해요.':'대화를 마치면 검토본에 정리해요.'} 가상 질문입니다. 개인정보를 입력하지 마세요.</small><div class="liveStatus" role="status" hidden></div></form>`
}
function bindConversation(form,home=false,resume=null){
 const k=form.dataset.key,profile=current(),previous=profile.answers[k]
 const messages=[...(resume?.messages||previous?.messages||[])]
 const prompts=[...(resume?.prompts||previous?.prompts||[conversationPrompt(k,[])])]
 const status=form.querySelector('.liveStatus')
 const waiting=false
 const active=()=>form.isConnected&&(!home||dialog.open)&&current()===profile&&available().includes(k)
 function alertText(message='',error=false){
  status.hidden=!message;status.textContent=message;status.classList.toggle('failed',error)
 }
 const thread=form.querySelector('.thread'),input=form.querySelector('textarea')
 const end=form.querySelector('.finish'),send=form.querySelector('[type=submit]')
 const skip=form.querySelector('[data-do]')
 const bulk=form.closest('article')?.querySelector('[data-do=skipAll]')
 let edit=resume?.edit??-1
 input.value=resume?.text||''
 form.snapshot=()=>({messages:[...messages],prompts:[...prompts],text:input.value,edit})
 function controls(){
  const limit=false
  send.disabled=waiting||!input.value.trim()||limit
  input.readOnly=waiting||limit
  form.setAttribute('aria-busy',String(waiting))
  if(limit&&!waiting)alertText('12회까지 대화할 수 있어요. 대화를 마치거나 기존 답변을 수정해 주세요.')
  form.querySelectorAll('[data-turn]').forEach(b=>b.disabled=waiting)
  skip.disabled=waiting
  send.textContent=edit>=0?'수정 ↑':'전송 ↑'
  end.disabled=waiting||!messages.length||!!input.value.trim()||edit>=0
  skip.hidden=!!messages.length||!!input.value.trim()
  if(bulk)bulk.hidden=skip.hidden
 }
 function paint(){
  const prompt=(i)=>`<div class="speaker"><span>${spark}</span>커리어핏 AI · ${sample(k).name}</div>
   <div class="bubble">${esc(conversationPrompt(k,messages.slice(0,i)))}
   ${i?'':'<details><summary>원문과 출처</summary>'+cite(profile,sample(k))+'</details>'}</div>`
  thread.innerHTML=messages.map((m,i)=>prompt(i)+`<div class="mine">${esc(m)}</div><div class="replyMeta"><button type="button" class="link" data-turn="${i}">수정</button></div>`).join('')+prompt(messages.length)
  thread.scrollTop=thread.scrollHeight;controls()
 }
 thread.onclick=e=>{
  if(waiting||e.target.dataset.turn===undefined)return
  if(input.value.trim()&&!confirm('작성 중인 문장 대신 이전 답변을 수정할까요?'))return
  edit=Number(e.target.dataset.turn);input.value=messages[edit];controls();input.focus()
 }
 form.querySelector('.exampleAnswer').onclick=()=>{
  input.value=k==='cache'?(messages.length?'상품 변경 시 캐시 키를 삭제해 오래된 값 문제를 해결하고 검증했어요.':'상품 조회 API에 Redis 캐시를 직접 구현했어요.'):k==='map'?'조회 응답 시간이 500ms에서 250ms로 줄었어요.':'Python으로 표본 오류를 직접 검증했어요.'
  controls();input.focus()
 }
 input.oninput=controls
 input.onkeydown=e=>{
  if(waiting||e.isComposing||e.keyCode===229)return
  if(e.key==='Escape'&&edit>=0){e.preventDefault();edit=-1;input.value='';controls()}
  if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();if(!send.disabled)form.requestSubmit()}
 }
 form.onsubmit=async e=>{
  e.preventDefault()
  if(send.disabled||!active())return
  if(edit>=0&&edit<messages.length-1&&!confirm('이 답변 이후의 대화를 지우고 다시 이어갈까요?'))return
  const at=edit>=0?edit:messages.length
  const next=[...messages.slice(0,at),input.value.trim()]
  messages.splice(at,Infinity,next[at]);edit=-1;input.value='';paint();input.focus()
 }
 end.onclick=async()=>{
  if(end.disabled||!active())return
  end.disabled=true
  const a=conversationFacts(k,messages)
  if(home)submitAnswer(k,a)
  else saveChat(k,a)
 }
 paint()

}
function assessmentView(p,k){
 const a=p.answers[k],hint=a?.assessment
 if(!hint)return a?.messages&&a.build?'<p class="hint">기술 사용은 확인했지만 숙련도를 판단할 구체적인 구현 과정이 더 필요해요.</p>':''
 const v=evidence(p).skills.get(hint.skill)
 if(!v?.refs.some(x=>x.id===k))return ''
 return `<div class="chatAssessment"><strong>AI 숙련도 제안 · ${esc(hint.skill)} · ${levels[hint.level]}</strong>　<small>데모 예시</small>
 <p>${esc(hint.reason)}</p>${v.edited?'<small>직접 수정한 '+levels[v.level]+' 단계를 유지해요.</small>':v.level!==hint.level?'<small>기존 근거를 포함한 단계 · '+levels[v.level]+'</small>':''}
 <details><summary>대화 근거 보기</summary><p>단계 기준 · ${levelGuide[hint.level]}</p>${(hint.quotes||a.messages).map(t=>'<p>'+esc(t)+'</p>').join('')}</details></div>`
}
function writeAnswer(p,k,a){
 p.answers[k]=a
 if(k==='cache'&&!a.build&&!evidence(p).skills.has('Redis'))delete p.levels.Redis
}
function submitAnswer(k,a){
 const p=clone(current())
 const before=state.draft?recommend(p):state.result
 writeAnswer(p,k,a)
 if(state.draft){state.draft=p;persist()}
 else applyProfile(p,true)
 const diff=changes(before,state.draft?recommend(p):state.result)
 render()
 const next=pending()[0]
 const title=a.skip?'질문을 건너뛰었어요.':a.build?'Redis 캐시 구현 경험을 확인했어요.':'답변을 기록했어요.'
 modal(title,`<p>내 답변 · ${sample(k).name} · ${esc(answerText(a))}</p>
 ${a.skip?'':'<p class="hint">'+explain(k,a)+'</p>'}
 ${assessmentView(p,k)}
 <section class="block"><h3>${state.draft?'검토본 미리보기':'추천 전후 비교'}</h3>
 ${diffView(diff)}${state.draft?'<small>검토를 마치고 반영하면 홈 추천이 변경돼요.</small>':''}</section>
 <div class="foot">${btn('ask','답변 수정',k)}${state.draft?btn('step','변경 사항 확인',3):btn('undo','되돌리기')}
 ${next?btn('ask','다음 질문',next):''}
 ${state.draft?primary('step','추가 질문 보기 →',2):primary('changed',diff.length?'변경된 추천 보기 →':'추천 보기 →')}</div>`)
}
function explain(k,a){
 if(a.skip)return '기존 근거를 유지했어요.'
 if(k==='cache')return a.build?'Redis 구현 경험을 반영했어요. 팀 성과와 개인 숙련도는 구분해요.':a.measure?'측정 경험만 기록하고 구현 경험에서는 제외했어요.':'답변을 Redis 구현 근거로 사용하지 않아요.'
 if(k==='map')return a.none?'수치 없이 기존 경험을 유지해요.':a.before>a.after?'응답 시간 개선을 조회 경험에 연결해요.':'측정 기록만 남기고 개선 성과로 쓰지 않아요.'
 return '사용자가 직접 설명한 검증 사례를 근거로 사용해요.'
}
