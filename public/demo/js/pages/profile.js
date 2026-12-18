let myEdit=null,tab=0,dirty=false
const editProfile=()=>page==='my'?myEdit:state.draft
const editTabs=['기본 정보','프로젝트','기술 숙련도','자격·어학','계정·알림']
function preview(p){
 const list=recommend(p)
 return `<h3>추천 미리보기</h3>${list.map(r=>`<p><b>${jobs[r.id].company}</b><small class="source">${jobs[r.id].title}</small></p>`).join('')||'<p>추천할 근거가 부족해요.</p>'}
 <small>${state.draft?'검토본을 최종 반영하기 전에는 홈 추천이 유지돼요.':'저장 전에는 기존 추천을 유지해요.'}</small>
 ${btn('preview','예상 변경 확인 →')}`
}
function taskText(p,x){
 return p.tasks[x.id]?.task||(x.team?'상품 조회 캐시 개선':x.task)
}
function dutyTitle(p,x){
 const text=esc(taskText(p,x))
 return `<button type="button" class="editDuty" data-do="project" data-id="${esc(x.id)}" aria-label="${text} 수정"><span>${text}</span>${pencil}</button>`
}
const pencil='<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M4 16 16 4a2.83 2.83 0 0 1 4 4L8 20l-5 1zM14 6l4 4"/></svg>'
function deleteButton(action,id,label){
 return `<button type="button" class="deleteWork" data-do="${action}" data-id="${esc(id)}" title="${esc(label)}" aria-label="${esc(label)}">
  <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7"/></svg></button>`
}
function confirmRemoval(id,whole){
 const p=editProfile()||current(),rows=active(p)
 const task=rows.find(x=>x.id===id)
 if(!task)return
 const group=rows.filter(x=>x.name===task.name)
 const targets=whole?group:[task]
 const kind=whole?'프로젝트':group.length===1?'업무와 프로젝트':'업무'
 const detail=whole?`<strong>${esc(task.name)}</strong>의 업무 ${group.length}건을 모두 삭제해요.`:
  `<strong>${esc(taskText(p,task))}</strong> 업무를 삭제해요.${group.length===1?` 마지막 업무라서 <strong>${esc(task.name)}</strong> 프로젝트도 함께 사라져요.`:''}`
 modal(kind+'를 삭제할까요?',`<p>${detail}</p><p>해당 업무의 기술 연결과 답변도 삭제돼요. 등록한 원본 자료는 유지돼요.</p>
  <div class="foot"><button type="button" data-do="close" autofocus>취소</button><button type="button" class="primary" id="confirmRemoval">${kind} 삭제</button></div>`)
 $('#confirmRemoval').onclick=()=>{
  const next=page==='my'?myEdit:ensureDraft()
  const ids=new Set(targets.map(x=>x.id))
  for(const x of targets)if(!x.manual)next.removed.push(x.id)
  next.manual=next.manual.filter(x=>!ids.has(x.id))
  pruneProfile(next)
  closeModal()
  updateEditor()
  const remaining=active(next)
  const focus=remaining.find(x=>x.name===task.name)||remaining[Math.min(rows.indexOf(targets[0]),remaining.length-1)]
  const button=focus?$(`.editDuty[data-id="${focus.id}"]`):$('main [data-do="project"]')
  button?.focus({preventScroll:true})
  notify(page==='my'?'삭제했어요. 변경 사항을 저장해 주세요.':'검토본에서 삭제했어요.')
 }
}
function projectGroups(p,content,empty){
 const rows=active(p)
 return unique(rows.map(x=>x.name)).map(name=>{
  const group=rows.filter(x=>x.name===name)
  const periods=unique(group.map(x=>x.period))
  const shared=periods.length===1
  const duration=page==='my'&&!group[0].manual?' · '+(group[0].id==='review'?2:3)+'개월':''
  return `<section class="work"><div class="projectHead">
   <svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M3 7V5a1 1 0 0 1 1-1h6l2 3h8a1 1 0 0 1 1 1v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7ZM3 10h18"/></svg>
   <h4>${esc(name)}</h4><span>업무 ${group.length}건</span>
   ${shared&&periods[0]?`<small>${esc(periods[0])+duration}</small>`:''}
   <div class="projectActions"><button type="button" class="addDuty" data-do="addDuty" data-id="${esc(name)}" aria-label="${esc(name)} 업무 추가">+ 업무 추가</button>
   ${deleteButton('removeProject',group[0].id,name+' 프로젝트 삭제')}</div></div>
  ${group.map((x,i)=>{
   const on=!p.excluded.includes(x.id)
   return `<div class="duty ${on?'':'off'}">
    <div class="dutyHead"><span class="taskNumber">업무 ${i+1}</span>${dutyTitle(p,x)}
    ${deleteButton('removeTask',x.id,taskText(p,x)+' 업무 삭제')}</div>
    ${shared||!x.period?'':'<small class="source">'+esc(x.period)+'</small>'}
    ${!on?'<small class="excluded">추천에서 제외됨</small>':''}
    ${content(x,on)}
   </div>`
  }).join('')}</section>`
 }).join('')||`<p>${empty}</p>`
}
function projects(p){
 return `<div class="line"><h3>프로젝트 관리</h3>${btn('project','+ 프로젝트 추가')}</div><p class="hint">업무 제목을 눌러 내용과 기술 태그를 수정하세요. 체크한 업무만 추천에 반영돼요.</p>`+
 projectGroups(p,(x,on)=>`<div class="myDuty">
  ${x.team?`<small class="source">내 역할 · ${esc(answerText(p.answers[x.id]))}</small>`:''}
  ${chips(x.team&&!p.answers[x.id]?.build?[]:linkedSkills(p,x))}
  <div class="row task-actions">
   <label><input type="checkbox" data-do="toggleTask" data-id="${x.id}" ${on?'checked':''}> 추천에 포함</label>
   <details class="workSource"><summary>원문과 출처</summary>${cite(p,x)}</details>
  </div></div>`,'등록된 프로젝트가 없어요.')
}
function credentials(p,edit){
 return ['cert','language'].map((k,i)=>`<div class="section"><div class="line"><h3>${i?'어학 성적':'기술 자격증'}</h3>${edit?btn('record','+ 추가',k):''}</div>
 ${records(p,k).map((v,n)=>`<div class="line"><span>${esc(v)}<small class="source">${p[k]?'내 기록':'이력서 · 2쪽'}</small></span>${edit?btn('record','수정',k+':'+n):''}</div>`).join('')||'<p class="hint">등록된 항목이 없어요.</p>'}</div>`).join('')
}
function basics(p){
 return `<div class="fields" id="basics">
 <label>가상 이름<input readonly name="name" value="${esc(p.name)}" maxlength="24" required></label>
 <label>희망 직무${select('role','희망 직무',rolesList,p.role,false)}</label>
 <label>경력 (년, 신입은 0)<input name="years" type="number" min="0" max="60" required value="${p.years}"></label>
 <label>희망 연봉 (만원 이상)<input name="min" required type="number" min="0" max="999999" value="${p.min}"></label>
 <label><input type="checkbox" name="includeUnknown" ${p.includeUnknown?"checked":""}> 연봉 미공개 포함</label><div class="wide">희망 지역<div class="choices">${regionsList.map(x=>`<label><input type="checkbox" name="regions" value="${x}" ${p.regions.includes(x)?'checked':''}>${x}</label>`).join('')}</div></div>
 </div><div class="section"><h3>내 자료와 역량</h3><p>등록 자료 ${state.sources.length}건 · 프로젝트 ${unique(active(p).map(x=>x.name)).length}개</p>
 <div class="row">${btn('step','자료 관리 →',0)}${btn('step','AI 분석 결과 →',1)}</div></div>`
}
function accountPanel(){
 const a=state.account
 return `<section class="section"><h2>카카오톡 알림</h2><div class="line">${a.target||'연결되지 않음'}${btn('connect',a.target?'대상 변경':'가상 계정 연결')}</div>
 <div class="line">${a.consent?'수신 동의 중':'수신 꺼짐'}${btn('consent',a.consent?'수신 동의 해제':'수신 동의하고 켜기')}</div>
 <p class="hint">예시 메시지이며 실제로 발송되지 않아요.</p>${btn('message','메시지 미리보기','','secondary')}</section>
 <section class="section"><h2>체험 계정</h2><p>이 탭에만 저장되는 가상 계정이에요.</p>
 <div class="row">${btn('logout','로그아웃')}${btn('leave','회원 탈퇴','','danger')}</div></section>`
}
function editor(p){
 return `<div class="tabs">${editTabs.map((t,i)=>i===4&&page!=='my'?'':`<button data-do="tab" data-id="${i}" aria-selected="${tab===i}"><span class="long-tab">${t}</span><span class="short-tab">${['기본','프로젝트','숙련도','자격·어학','계정·알림'][i]}</span></button>`).join('')}</div>
 ${[basics,projects,p=>skillHeading()+levelsList(p),p=>credentials(p,true),accountPanel][tab](p)}`
}
function myPage(){
 myEdit??=clone(current())
 return titleBlock('마이페이지',state.draft?'새 분석을 검토 중이에요. 수정한 내용은 검토본에 저장돼요.':'자료 분석 없이도 내 경험과 희망 조건을 바꿀 수 있어요.')+
 `<div class="workspace"><div class="sheet">${editor(myEdit)}
 <div class="bar-actions" ${tab===4&&!dirty?'hidden':''}>${btn('revert','변경 취소')}${primary('saveProfile',state.draft?'검토본에 저장':'저장하고 추천 갱신')}</div></div>
 <aside class="rail" id="preview">${preview(myEdit)}</aside></div>`
}
function updateEditor(redraw=true){
 if(page==='my')dirty=true
 else persist()
 if(redraw)render()
 else $('#preview').innerHTML=preview(editProfile())
}
function bindBasics(temp){
 if(!temp&&!$('main #basics'))return
 $('#basics').oninput=e=>{
  const p=temp||editProfile(),el=e.target
  if(el.name==='includeUnknown'){p.includeUnknown=el.checked}else if(el.name==='regions'){
   const list=Array.from($('#basics').querySelectorAll('[name=regions]:checked'),x=>x.value)
   if(!list.length){el.checked=true;notify('지역을 하나 이상 선택해 주세요.');return}
   p.regions=list
  }else{
   if(!el.checkValidity()||!el.value.trim())return
   p[el.name]=el.type==='number'?+el.value:el.value.trim()
  }
  if(!temp)updateEditor(false)
 }
}
function validBasics(){
 for(const el of document.querySelectorAll('main #basics input,dialog[open] #basics input')){
  if(!el.reportValidity()||!el.value.trim()){el.focus();notify('입력값을 확인해 주세요.');return false}
 }
 return true
}
function projectDialog(id,projectName=''){
 const p=page==='my'?myEdit:clone(current())
 const rows=active(p),x=rows.find(t=>t.id===id),manual=!x||x.manual
 const periods=unique(rows.filter(t=>t.name===projectName).map(t=>t.period).filter(Boolean))
 const period=periods.length===1?periods[0]:''
 const selected=x?techTags(p,x):[]
 const locked=x?.team&&!p.answers[x.id]?.build
 const context=projectName?`<div class="wide dutyContext"><strong>${esc(projectName)}</strong><small>${esc(period)}</small></div>
 ${periods.length>1?`<label class="wide">업무 기간<select name="period" required><option value="">기간 선택</option>${periods.map(t=>`<option>${esc(t)}</option>`).join('')}</select></label>`:''}`:
 manual?`<label>프로젝트명<input name="name" maxlength="60" required value="${esc(x?.name)}"></label><label>기간<input name="period" maxlength="40" placeholder="2026.03–05" value="${esc(x?.period)}"></label>`:'<strong class="wide">'+esc(x.name)+'</strong>'
 modal(projectName?'업무 추가':x?'담당 업무와 기술 수정':'프로젝트 추가',`<form id="projectForm" class="fields">
 ${context}
 <label class="wide">내가 맡은 업무<textarea name="task" required maxlength="300">${x?esc(taskText(p,x)):''}</textarea></label>
 ${locked?'<small class="wide">캐시 구현 여부는 추가 질문에서 먼저 확인해 주세요.</small>':'<div class="wide"><strong>사용 기술</strong><div class="formTags"></div></div>'}
 ${x&&page==='analysis'?`<label class="wide inclusion"><input type="checkbox" name="included" ${p.excluded.includes(id)?'':'checked'}> 추천에 포함</label>`:''}
 <button class="primary wide">${projectName?'업무 추가':'확인'}</button></form>`)
 const search=locked?null:tagPicker($('#projectForm .formTags'),p,selected)
 if(projectName)$('#projectForm textarea').focus()
 $('#projectForm').onsubmit=e=>{
  if(search?.value.trim()){e.preventDefault();search.focus();notify('입력한 기술을 추가하거나 입력란을 비워 주세요.');return}
  e.preventDefault()
  const data=Object.fromEntries(new FormData(e.target))
  const task=data.task.trim(),skills=selected
  const name=projectName||data.name?.trim()
  if(!task||(manual&&!name))return notify('내용을 입력해 주세요.')
  const taskId=id||crypto.randomUUID()
  if(manual){
   const item={id:taskId,name,period:data.period?.trim()??period,task,text:task,skills:Object.fromEntries(skills.map(k=>[k,0])),manual:true}
   if(x)p.manual[p.manual.findIndex(t=>t.id===id)]=item
   else p.manual.push(item)
  }else{
   p.tasks[id]={...p.tasks[id],task}
   if(!locked)storeTags(p,x,skills)
  }
  if(page==='analysis'){
   if(x)p.excluded=data.included?p.excluded.filter(k=>k!==id):unique([...p.excluded,id])
   state.draft=p;state.undo=null
  }
  closeModal();updateEditor()
  if(projectName){
   const title=$(`.editDuty[data-id="${taskId}"]`)
   title.focus({preventScroll:true})
   title.closest('.duty').scrollIntoView({block:'nearest'})
   notify(page==='my'?'업무를 추가했어요. 아래에서 변경 사항을 저장해 주세요.':'검토본에 업무를 추가했어요.')
  }
 }
}
function recordDialog(id){
 const [k,index]=id.split(':'),items=records(editProfile()||current(),k).slice()
 modal(k==='cert'?'기술 자격증':'어학 성적',`<form id="recordForm"><label>이름과 등급 또는 점수<input required maxlength="80" name="value" value="${esc(items[index])}" placeholder="${k==='cert'?'SQLD':'OPIc IH'}"></label><div class="foot">${index!=null?'<button type="button" id="deleteRecord">삭제</button>':''}<button class="primary">확인</button></div></form>`)
 function save(){const p=page==='my'?myEdit:ensureDraft();p[k]=unique(items);closeModal();updateEditor()}
 if($('#deleteRecord'))$('#deleteRecord').onclick=()=>{items.splice(+index,1);save()}
 $('#recordForm').onsubmit=e=>{
  e.preventDefault()
  const value=e.target.elements.value.value.trim()
  if(!value)return notify('내용을 입력해 주세요.')
  items[index??items.length]=value
  save()
 }
}
