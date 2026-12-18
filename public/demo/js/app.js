let jobId,coachReturn=null
const navMarkup=()=>`<button class="brand" data-do="home"><svg width="29" height="29" viewBox="0 0 32 32"><path fill="#3455ed" d="M16 1A15 15 0 1 0 31 16V1ZM7 24l5-12 13-5-6 12Z"/></svg>커리어핏</button>${state.signed?Object.entries(pages).map(([k,n])=>`<button data-do="${k}" ${page===k||page==='detail'&&k==='jobs'?'aria-current="page"':''}>${n}${k==='saved'&&state.saved.length?' '+state.saved.length:''}</button>`).join(''):''}`
function render(){
 tip.hidden=true
 $('nav').innerHTML=navMarkup()
 $('main').classList.toggle('coach-first',['home','jobs','saved'].includes(page))
 document.title='커리어핏 · '+(state.signed?(pages[page]||jobs[jobId]?.title):'로그인')
 if(!state.signed){
  $('main').innerHTML=`<section class="sheet login"><h1>커리어핏 체험 로그인</h1><p>실제 계정 정보 없이 가상 프로필로 이용해 보세요.</p>${primary('login','체험 계정으로 시작')}</section>`
  return
 }

 $('main').innerHTML=page==='home'?home():page==='analysis'?analysis():page==='my'?myPage():page==='detail'?detail(jobs[jobId]):catalog()
 if(page==='jobs')bindCatalog()
 if($('.intake'))mountIntake($('.intake'),state.sources,changeSources)
 bindBasics()
 bindReview()
}
function navigate(dest,push=true){
 closeModal()
 if(page==='my'&&dest!=='my'){myEdit=null;dirty=false}
 if(dest==='my'&&page!=='my')tab=0
 page=dest
 if(push){
  history.replaceState({...history.state,y:scrollY},'')
  history.pushState({page,jobId},'','#'+(page==='detail'?'job/'+jobId:page))
 }
 render();scrollTo(0,0)
}
function restore(){
 const hash=location.hash.slice(1)
 const match=hash.match(/^job\/(\d+)$/)
 jobId=match?Number(match[1]):null
 const directChat=hash==='interview'&&state.signed&&available().length>0
 if(directChat){state.step=2;chatEdit=pending()[0]||available()[0]}
 const dest=directChat?'analysis':jobs[jobId]?'detail':Object.hasOwn(pages,hash)?hash:'home'
 navigate(dest,false)
 scrollTo(0,history.state?.y||0)
 if(hash==='coach'&&state.signed&&!coachReturn&&available().length)ask(pending()[0]||available()[0])
 if(state.signed&&coachReturn&&dest!=='detail'){
  if(coachReturn.page===dest&&available().includes(coachReturn.key)){
   coachDraft=coachReturn.answer
   ask(coachReturn.key)
   dialog.scrollTop=coachReturn.y
  }
  coachReturn=null
 }
}
history.scrollRestoration='manual'
window.onpopstate=()=>{
 if(dirty&&!canLeave()){
  history.pushState({page:'my'},'','#my')
  return
 }
 if(dirty){dirty=false;myEdit=null}
 restore()
}
window.addEventListener('beforeunload',e=>{
 if(dirty){e.preventDefault();e.returnValue=''}
})
function reset(empty,signed=true){
 state=initial(empty);state.signed=signed
 if(!signed)state.live.name='체험 사용자'
 chatEdit=null;myEdit=coachReturn=null;dirty=false;filters={};filtersOpen=false;highlights=[]
 persist();navigate('home')
}
function canLeave(){
 return !dirty||confirm('저장하지 않은 MY 변경 사항을 버리고 이동할까요?')
}
function showChanges(){
 modal('추천 변경 내역',`<p>변경 전 · ${names(state.previous)}</p><p>변경 후 · ${names(state.result.map(r=>r.id))}</p>${diffView(state.diff)}${state.undo?btn('undo','직전 답변 되돌리기'):''}`)
}
function handleClick(b){
 const {do:action,id,group,key:back}=b.dataset,j=jobs[id]
 if((Object.hasOwn(pages,action)||['step','logout','detail','changed'].includes(action))&&!canLeave())return
 if(Object.hasOwn(pages,action)){
  coachReturn=null
  if(action==='my'){myEdit=null;dirty=false;tab=0}
  if(action==='jobs'){filters={};filtersOpen=false}
  if(action==='analysis'&&state.step===4)state.step=1
  navigate(action);return
 }
 if(page==='analysis'&&['level','resetLevel','toggleTask','removeTask'].includes(action))ensureDraft()
 const p=editProfile()
 switch(action){
  case 'close':closeModal();break
  case 'login':state.signed=true;persist();navigate('home');break
  case 'logout':state.signed=false;persist();navigate('home');break
  case 'leave':modal('체험 계정을 탈퇴할까요?','<p>등록 자료, 답변, 관심 공고와 알림 설정이 모두 삭제돼요.</p>'+primary('withdraw','탈퇴하고 데이터 삭제'));break
  case 'withdraw':reset(true,false);break
  case 'reset':modal('데모 초기화','<p>이 데모의 변경 사항과 저장 공고를 지우고 다시 시작해요.</p><div class="foot">'+btn('empty','빈 상태로 시작')+primary('sample','예시로 시작')+'</div>');break
  case 'empty':reset(true);break
  case 'sample':reset(false);break
  case 'trySample':goStep(0);$('.intake-sample').click();runAnalysis();break
  case 'connect':{
   const a=state.account
   a.target=a.target==='테스트 계정 A'?'테스트 계정 B':'테스트 계정 A'
   a.consent=false;persist();render();notify('대상 연결 후 수신 동의가 필요해요.');break
  }
  case 'consent':
   if(!state.account.target)return notify('먼저 계정을 연결해 주세요.')
   state.account.consent=!state.account.consent;persist();render();break
  case 'message':modal('카카오톡 미리보기',`<div class="kakao"><strong>커리어핏 · 맞춤 채용 소식</strong>${state.result.map(r=>`<p>${jobs[r.id].company} · ${due(jobs[r.id])}<br>${jobs[r.id].title}</p>`).join('')||'<p>추천 공고가 없어 발송할 내용이 없어요.</p>'}</div><small>수신 ${state.account.consent?'동의':'꺼짐'} · 발송되지 않는 예시입니다.</small>`);break
  case 'clear':filters={};render();break
  case 'signal':modal(j.company,proof(j,+group)+(+group===0?'<p><a class="blue" href="../screens/proof/#pin-2">필수조건 판정 설계 보기 ↗</a></p>':'')+(page==='detail'?'':`<div class="foot">${btn('detail','전체 공고 상세 보기 →',id)}</div>`));break
  case 'fromCoach':
   coachReturn={page,key:back,answer:dialog.querySelector('#question').snapshot(),y:dialog.scrollTop}
   jobId=+id;navigate('detail');break
  case 'detail':jobId=+id;navigate('detail');break
  case 'back':if(history.state?.page==='detail')history.back();else navigate('jobs');break
  case 'jump':$('#part'+id).scrollIntoView({block:'start'});break
  case 'save':{
   const on=state.saved.includes(j.id)
   state.saved=on?state.saved.filter(x=>x!==j.id):[...state.saved,j.id]
   if(persist())notify(on?'저장을 해제했어요.':'공고를 저장했어요.')
   render()
   const el=$('main .save[data-id="'+id+'"]')||$('.save')||$('nav [aria-current]')
   el?.focus({preventScroll:true})
   break
  }
  case 'criteria':modal('추천 기준',`<p>모집 중인 ${state.live.role} 공고를 희망 지역(${state.live.regions.join(' · ')}), 경력과 연봉(${state.live.min.toLocaleString()}만원 이상 또는 협의)으로 좁혀요.</p>
   <p>필수조건을 모두 충족한 공고만 최대 3개 추천해요. 확인되지 않은 조건이 있는 공고도 전체 공고에서 볼 수 있어요.</p>
   <p>우대조건 충족 비율이 높은 순으로 보여주고, 같으면 업무 방식의 공통점을 비교해요. 체험용 정렬 예시예요.</p>
   <h3>컬처핏</h3>
   <p class="markLegend">${[2,1,0].map(n=>`<span>${catalogMark(n,true)} ${statusName(2,n)}</span>`).join('')}</p>
   <h3>공고 목록의 필수·우대조건</h3>
   <p class="markLegend">${[2,1,3,0].map(n=>`<span>${catalogMark(n)} ${states[n]}</span>`).join('')}</p>
   <small>기술 사용 경험과 숙련도는 따로 봐요. 컬처핏은 공개된 업무 방식과 경험의 공통점에 관한 AI 해석이에요. 합격 가능성을 나타내지 않아요.</small>`);break
  case 'toSkills':document.getElementById('skills').scrollIntoView();break
  case 'preferences':preferences();break
  case 'savePrefs':savePreferences();break
  case 'chatAt':goStep(2,id);break
  case 'chatSkip':if(current().answers[id]){chatEdit=null;render()}else saveChat(id,{skip:true});break
  case 'ask':ask(id);break
  case 'skip':if(current().answers[id])closeModal();else submitAnswer(id,{skip:true});break
  case 'summary':goStep(3);break
  case 'skipAll':{
   const next=clone(current())
   for(const k of pending())next.answers[k]={skip:true}
   state.draft=next;state.undo=null
   goStep(2);break
  }
  case 'undo':if(state.undo&&!state.draft){closeModal();applyProfile(state.undo);render();notify('직전 답변을 되돌렸어요.')}break
  case 'diff':showChanges();break
  case 'changed':navigate('home');$('.heading')?.scrollIntoView({block:'start'});break
  case 'step':if(validBasics())goStep(+id);break
  case 'run':case 'fail':runAnalysis(action==='fail');break
  case 'discard':
   if(!confirm('검토 중인 답변과 수정 내용을 버릴까요?'))return
   state.draft=null;goStep(0);break
  case 'apply':
   if(!state.draft||!validBasics())return
   refresh(()=>{
    const next=state.draft
    if(!next)return
    const oldSkills=evidence(state.live).skills
    const addedSkills=[...evidence(next).skills.keys()].filter(k=>!oldSkills.has(k))
    const receipt={before:state.result,changes:profileDelta(state.live,next),addedSkills}
    state.draft=null;state.step=4;applyProfile(next,false,receipt);render();scrollTo(0,0)
   });break
  case 'preview':{
   const next=recommend(p||current())
   modal('추천 미리보기',`<p>현재 · ${names(state.result.map(x=>x.id))}</p><p>예상 · ${names(next.map(x=>x.id))}</p>${diffView(changes(state.result,next))}
   ${next.map(r=>fold(jobs[r.id].company+' · 조건 비교',labels.map((_,i)=>proof(jobs[r.id],i,false,p||current())).join(''))).join('')}`);break
  }
  case 'tab':if(validBasics()){tab=+id;render()}break
  case 'guide':showLevelGuide();break
  case 'resetLevel':case 'level':{
   const opened=[...document.querySelectorAll('.changeSummary details')].map(d=>d.open)
   const expanded=Array.from(document.querySelectorAll('.ability')).filter(el=>el.querySelector('details').open).map(el=>el.querySelector('button').dataset.id)
   const v=evidence(p).skills.get(id)
   const value=action==='resetLevel'?v.base:+b.dataset.value
   if(action==='resetLevel')delete p.levels[id]
   else p.levels={...p.levels,[id]:{value,basis:v.basis}}
   updateEditor()
   document.querySelectorAll('.changeSummary details').forEach((d,i)=>d.open=!!opened[i])
   for(const el of document.querySelectorAll('.ability')){
    if(expanded.includes(el.querySelector('button').dataset.id))el.querySelector('details').open=true
   }
   Array.from(document.querySelectorAll('[data-do=level]')).find(el=>el.dataset.id===id&&+el.dataset.value===value)?.focus({preventScroll:true})
   break
  }
  case 'toggleTask':p.excluded=b.checked?p.excluded.filter(x=>x!==id):[...p.excluded,id];updateEditor();break
  case 'project':projectDialog(id);break
  case 'addDuty':projectDialog('',id);break
  case 'removeTask':
   if(!confirm('이 업무와 연결된 기술, 답변을 프로필에서 삭제할까요? 원본 자료는 유지돼요.'))return
   if(sample(id))p.removed.push(id)
   p.manual=p.manual.filter(x=>x.id!==id)
   delete p.tasks[id];delete p.answers[id];updateEditor();break
  case 'record':recordDialog(id);break
  case 'revert':myEdit=null;dirty=false;render();notify('저장 전 변경을 취소했어요.');break
  case 'saveProfile':
   if(!validBasics())return
   if(state.draft){
    state.draft=myEdit;dirty=false;goStep(3);notify('검토본에 저장했어요. 변경 사항을 확인하세요.')
   }else refresh(()=>{applyProfile(myEdit);dirty=false;myEdit=null;render();showChanges()})
   break
 }
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-do]')
 if(b)handleClick(b)
})

restore()
