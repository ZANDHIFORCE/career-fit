// A tag belongs to this task only. Collaboration evidence stays separate.
const linkedSkills=(p,x)=>p.tasks[x.id]?.skills??Object.keys(x.skills)
const techTags=(p,x)=>x.team&&!p.answers[x.id]?.build?[]:linkedSkills(p,x).filter(k=>!collaborationSkills.has(k))
const tagKey=s=>s.trim().replace(/\s+/g,' ').toLowerCase()
function catalogTags(p){
 const names=['Redis','JPA','Docker','Kafka','Java','Spring Boot','MySQL','REST API','Git','React','TypeScript',...skillNames,...active(p).flatMap(x=>techTags(p,x))]
 return unique(names).filter(k=>!blockedTag(k))
}
function blockedTag(k){
 return /^(SQLD|경력\s*\d+년.*|성능 분석|데이터 검증|협업 경험|코드 리뷰|measure|order|cache|review|map|paper|cert)$/i.test(k)
}
function storeTags(p,x,list){
 const keep=linkedSkills(p,x).filter(k=>collaborationSkills.has(k))
 const skills=unique([...list,...keep])
 if(x.manual)x.skills=Object.fromEntries(skills.map(k=>[k,0]))
 else p.tasks[x.id]={...p.tasks[x.id],skills}
}
function tagButtons(values){
 return values.map((k,i)=>`<button type="button" data-minus="${i}" aria-label="${esc(k)} 연결 해제">${esc(k)} <span aria-hidden="true">×</span></button>`).join('')
}
function taskTags(p,x){
 if(x.team&&!p.answers[x.id]?.build)return ''
 const values=techTags(p,x)
 return `<div class="techTags" data-task-id="${esc(x.id)}"><div class="tagList">${tagButtons(values)}
 ${values.length>5?`<button type="button" class="tagMore" aria-expanded="false">${values.length-4}개 더보기</button>`:''}
 <button type="button" class="tagPlus" aria-expanded="false" aria-label="${esc(x.name)} 기술 추가">＋ 기술</button></div><div class="tagSlot"></div></div>`
}
function tagPicker(root,p,selected,commit){
 const pool=catalogTags(p)
 let options=[]
 root.innerHTML=`<div class="pickBox">
 ${commit?'':'<div class="tagList"></div>'}
 <div class="tagSearch"><input type="search" maxlength="48" aria-label="기술 검색 또는 직접 입력" placeholder="기술 검색 또는 직접 입력" autocomplete="off"><button type="button" class="insertTag">추가</button></div>
 <div class="suggestions"></div><button type="button" class="suggestMore" hidden></button><small role="status"></small></div>`
 const input=root.querySelector('input'),add=root.querySelector('.insertTag'),suggestions=root.querySelector('.suggestions')
 const more=root.querySelector('.suggestMore')
 function expand(open){
  suggestions.classList.toggle('expanded',open)
  more.setAttribute('aria-expanded',open)
  more.textContent=open?'접기 ↑':`기술 ${options.length}개 모두 보기 ↓`
  if(!open){
   suggestions.scrollTop=0
   more.hidden=suggestions.scrollHeight<=suggestions.clientHeight
  }
 }
 more.onclick=()=>expand(!suggestions.classList.contains('expanded'))
 const norm=()=>input.value.trim().replace(/\s+/g,' ')
 function draw(){
  const typed=norm(),q=tagKey(typed)
  const exists=k=>selected.some(t=>tagKey(t)===tagKey(k))
  const match=pool.find(t=>tagKey(t)===q)
  options=pool.filter(k=>!exists(k)&&tagKey(k).includes(q))
  const msg=exists(typed)?'이미 추가한 기술이에요.':blockedTag(typed)?'기술 이름을 입력해 주세요.':/[,，]/.test(typed)?'한 번에 한 가지 기술을 입력해 주세요.':''
  root.querySelector('small').textContent=msg||(q&&!match?'목록에 없는 기술은 Enter로 직접 추가할 수 있어요.':'')
  add.disabled=!typed||!!msg
  suggestions.innerHTML=options.map((v,i)=>`<button type="button" data-option="${i}">＋ ${esc(v)}</button>`).join('')
  expand(false)
  if(!commit)root.querySelector('.tagList').innerHTML=tagButtons(selected)
 }
 function insert(k){
  if(!k||selected.some(v=>tagKey(v)===tagKey(k)))return
  selected.push(k)
  if(commit)return commit(selected)
  input.value='';draw();input.focus()
 }
 const manual=()=>{if(!add.disabled)insert(pool.find(k=>tagKey(k)===tagKey(norm()))||norm())}
 add.onclick=manual
 input.oninput=draw
 input.onkeydown=e=>{
  if(e.key==='Enter'&&!e.isComposing){e.preventDefault();manual()}
  if(commit&&e.key==='Escape'){e.preventDefault();root.closest('.techTags').querySelector('.tagPlus').click()}
 }
 root.onclick=e=>{
  const b=e.target.closest('button')
  if(!b)return
  if(b.hasAttribute('data-option'))insert(options[+b.dataset.option])
  if(b.hasAttribute('data-minus')){selected.splice(+b.dataset.minus,1);draw()}
 }
 draw()
 return input
}
function bindTags(){
 for(const root of document.querySelectorAll('main .techTags')){
  const id=root.dataset.taskId,plus=root.querySelector('.tagPlus'),slot=root.querySelector('.tagSlot')
  function save(values){
   const p=ensureDraft(),x=active(p).find(item=>item.id===id)
   if(!x)return
   storeTags(p,x,values)
   updateEditor()
   document.querySelector('.techTags[data-task-id="'+id+'"] .tagPlus')?.focus({preventScroll:true})
  }
  root.querySelector('.tagList').onclick=e=>{
   const b=e.target.closest('button')
   if(!b)return
   const p=current(),x=active(p).find(t=>t.id===id),values=techTags(p,x)
   if(b.matches('.tagMore')){
    const open=b.getAttribute('aria-expanded')!=='true'
    b.setAttribute('aria-expanded',open)
    b.textContent=open?'접기':(values.length-4)+'개 더보기'
    return
   }
   if(b!==plus){
    const [removed]=values.splice(+b.dataset.minus,1)
    save(values)
    notify(removed+' 연결을 이 업무에서 해제했어요.')
    return
   }
   const open=!slot.firstChild
   plus.setAttribute('aria-expanded',open)
   plus.textContent=open?'닫기':'＋ 기술'
   slot.replaceChildren()
   if(open)tagPicker(slot,p,values,save).focus()
   else plus.focus()
  }
 }
}
