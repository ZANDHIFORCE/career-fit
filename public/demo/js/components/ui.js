const $=q=>document.querySelector(q)
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const dialog=$('dialog'),tip=$('#tip')
const arrow='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 12h15m-6-6 6 6-6 6"/></svg>'
const pages={home:'홈',jobs:'채용 공고',analysis:'AI 역량 분석',saved:'저장',my:'MY'}
function logo(i){
 return `<svg class="logo" role="img" aria-label="${firms[i]}" width="42" height="42" viewBox="0 0 44 44" fill="white"><rect width="44" height="44" rx="12" fill="${palette[i]}"/>${logos[i]||`<text x="22" y="30" font-size="22" text-anchor="middle" font-weight="bold">${['N','B','H','W','A','R','F','O','S','D'][i-4]}</text>`}</svg>`
}
function notify(msg){
 const t=$('#toast')
 ;(dialog.open?dialog:document.body).append(t)
 t.textContent=msg
 clearTimeout(timer);timer=setTimeout(()=>t.textContent='',2500)
}
function modal(title,body){
 tip.hidden=true
 document.body.append($('#toast'))
 dialog.innerHTML=`<div class="top"><h2 id="title">${title}</h2><button data-do="close" aria-label="닫기">×</button></div>${body}`
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0
}
dialog.onclose=()=>{document.body.append($('#toast'))}
function matchText(i,{status,count}){
 if(i===2)return (count?'공통점 '+count+'개 · ':'')+statusName(i,status)
 return status===2?'모두 충족':status===1?count+'개 충족':states[status]
}
function saveButton(j){
 const on=state.saved.includes(j.id)
 return `<button class="save" data-do="save" data-id="${j.id}" aria-label="${j.company} 저장${on?' 해제':''}" aria-pressed="${on}"><svg width="21" height="21" viewBox="0 0 24 24" fill="${on?'currentColor':'none'}" stroke="currentColor" stroke-width="1.8"><path d="M5 4q0-2 2-2h10q2 0 2 2v17l-7-5-7 5Z"/></svg></button>`
}
const salaryText=j=>j.min?j.min.toLocaleString('ko-KR')+'~'+j.max.toLocaleString('ko-KR')+'만원':'연봉 협의'
const meta=j=>[j.region,j.career,salaryText(j)].join(' · ')
const due=j=>j.due==null?'상시':j.due<0?'마감':'D-'+j.due
const listLabels=['필수','우대','컬처핏']
function catalogMark(status,culture=false){
 const listFit=culture&&(page==='jobs'||page==='saved')
 const ring=culture&&!listFit
 const filled=status===1||status===2,partial=ring&&status===1
 return `<svg class="catalogMark${ring?' homeMark':''}" data-state="${status}" aria-hidden="true" viewBox="0 0 28 28" width="28" height="28">
  <circle cx="14" cy="14" r="${partial?5:filled?10:9}" fill="${filled?'currentColor':'none'}" stroke="${filled?'none':'currentColor'}" stroke-width="2"/>
  ${ring&&filled?`<circle cx="14" cy="14" r="12.9" fill="none" stroke="${partial?'#e2ecea':'currentColor'}" stroke-width="2.1"/>`:''}
  ${status===0&&!listFit?'<path d="M11.3 11.4a2.7 2.7 0 1 1 4.2 2.25Q14 14.6 14 16M14 19v.1" stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none"/>':''}
 </svg>`
}
function matchVisual(g,i){
 if(i===2)return {graphic:catalogMark(g.status,true),caption:statusName(i,g.status),value:matchText(i,g)}
 const total=g.items.length
 const pct=total?Math.round(g.count/total*100):null
 const caption=total?g.count+' / '+total+'개':'항목 없음'
 const display=total?pct+'%':'—'
 return {graphic:`<strong class="matchMeter" style="--amount:${pct??0}%">${display}</strong>`,
  caption,value:total?display+' · '+total+'개 중 '+g.count+'개 충족':caption}
}
function homeMatch(g,i){
 const {graphic,caption,value}=matchVisual(g,i)
 return {value,content:`<span>${listLabels[i]}</span>${graphic}<small>${caption}</small>`}
}
function jobSignals(r,isHome=false){
 const j=jobs[r.id]
 const buttons=r.groups.map((g,i)=>{
  const status=statusName(i,g.status)
  const {value,content}=isHome?homeMatch(g,i):{value:status,content:catalogMark(g.status,i===2)}
  return `<button class="signal" data-do="signal" data-id="${j.id}" data-group="${i}" data-state="${g.status}" data-status="${status}" ${isHome?"aria-description":"aria-label"}="${j.company} ${labels[i]} ${value}">${content}</button>`
 })
 return `<div class="signals">${buttons.join('')}</div>`
}
function jobRow(r){
 const j=jobs[r.id]
 const title=`<h3>${j.title}</h3><small>${meta(j)}</small>`
 return `<article class="job catalogJob">
  ${logo(j.firm)}
  <button class="jobinfo" data-do="detail" data-id="${j.id}"><strong>${j.company}</strong>${title}</button>
  <span class="deadline">${due(j)}</span>${jobSignals(r)}
  <div class="actions">${saveButton(j)}</div></article>`
}
function homeCard(r){
 const j=jobs[r.id]
 const actions=`<div class="actions"><span>${due(j)}</span>${saveButton(j)}</div>`
 const changed=highlights.includes(j.id)
 return `<article class="job homeCard ${changed?'changed':''}">
   <div class="cardTop">${logo(j.firm)}<strong>${j.company}</strong>${changed?'<b>추천 변경</b>':''}${actions}</div>
   <button class="jobinfo" data-do="detail" data-id="${j.id}" aria-description="${j.company} 상세 보기">
    <h3>${j.title}</h3><small>${j.region} · ${j.career}</small><span class="pay">${salaryText(j)}</span>
   </button>
   ${chips(j.required)}
   <p class="cardWork"><strong>주요 업무</strong>${esc(j.work)}</p>
   <p class="reason"><strong>${spark} 추천 이유</strong>${esc(r.reason)}</p>${jobSignals(r,true)}</article>`
}
function showTip(b){
 if(!b||dialog.open)return
 const rect=b.getBoundingClientRect()
 tip.innerHTML=proof(jobs[b.dataset.id],+b.dataset.group,true)+'<br><small>선택하면 전체 근거를 볼 수 있어요.</small>'
 tip.hidden=false
 const right=rect.right+12,left=rect.left-tip.offsetWidth-12
 tip.style.left=(right+tip.offsetWidth<=innerWidth-8?right:Math.max(8,left))+'px'
 tip.style.top=Math.max(8,Math.min(innerHeight-tip.offsetHeight-8,rect.top))+'px'
}
for(const event of ['mouseover','focusin'])document.addEventListener(event,e=>showTip(e.target.closest('.signal')))
for(const event of ['mouseout','focusout','scroll'])document.addEventListener(event,()=>tip.hidden=true)
document.addEventListener('keydown',e=>{if(e.key==='Escape')tip.hidden=true})


let timer,busyTimer,page='home'
const btn=(action,text,id='',cls='link')=>`<button type="button" class="${cls}" data-do="${action}" data-id="${esc(id)}">${text}</button>`
const primary=(action,text,id)=>btn(action,text,id,'primary')
const fold=(title,body,opened=false)=>`<details class="fold" ${opened?'open':''}><summary>${title}</summary>${body}</details>`
const titleBlock=(name,info='')=>`<div class="page-title"><h1>${name}</h1>${info?'<p>'+info+'</p>':''}</div>`
const chips=items=>`<div class="chips">${items.map(x=>'<span>'+esc(x)+'</span>').join('')}</div>`
const result=j=>state.result.find(r=>r.id===j.id)||compare(j,evidence(state.live))
const sourcesFor=(p,x)=>x.manual?'직접 등록':p.docs.filter(d=>x.types[d.type]).map(d=>d.name+' · '+x.types[d.type]).join(' / ')
const cite=(p,x)=>`<blockquote>${esc(x.text)}<small class="source">${esc(sourcesFor(p,x))}</small></blockquote>`
const names=ids=>ids.map(i=>jobs[i].company).join(' · ')||'추천 없음'
const diffView=diff=>diff.map(([,line])=>`<p>${esc(line)}</p>`).join('')||'<p>추천 목록과 조건 비교 결과는 그대로예요.</p>'
function busy(title,steps,done){
 let i=0
 modal(title,`<div class="processing">${spark}<p role="status" id="phase">${steps[0]}</p><progress max="${steps.length}" value="1"></progress></div><div class="foot">${btn('close','취소')}</div>`)
 function advance(){
  if(!dialog.open)return
  if(++i===steps.length){dialog.close();done();return}
  $('#phase').textContent=steps[i]
  $('progress').value=i+1
  busyTimer=setTimeout(advance,430)
 }
 busyTimer=setTimeout(advance,430)
}
const refresh=done=>busy('추천을 갱신하고 있어요',['희망 조건과 역량 비교','추천 전후 변화 정리'],done)
function closeModal(){
 clearTimeout(busyTimer)
 dialog.close()
}
dialog.oncancel=()=>clearTimeout(busyTimer)
