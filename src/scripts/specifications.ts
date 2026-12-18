const root=document.querySelector<HTMLElement>('.specs')!
const query=root.querySelector<HTMLInputElement>('#query')!
const statusText=root.querySelector<HTMLElement>('#status')!
const buttons=[...root.querySelectorAll<HTMLButtonElement>('[data-category]')]
const expand=root.querySelector<HTMLButtonElement>('#expand')!
const sections=[...root.querySelectorAll<HTMLElement>('[data-section]')]
const tidy=(s:string)=>s.toLowerCase().replace(/\s+/g,'')
const rows=[...root.querySelectorAll('details')].map(el=>({
 el,category:el.closest('section')!.dataset.section!,text:tidy(el.textContent||'')
}))
const initialStatus=statusText.textContent
let category=''
const visible=()=>rows.filter(r=>!r.el.hidden)
function label(){
 const shown=visible()
 expand.disabled=!shown.length
 expand.textContent=shown.length&&shown.every(r=>r.el.open)?'모두 접기':'모두 펼치기'
}
function filter(){
 const words=query.value.trim().toLowerCase().split(/\s+/)
 buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.category===category)))
 for(const row of rows)row.el.hidden=!!(category&&category!==row.category)||!words.every(w=>row.text.includes(w))
 for(const s of sections)s.hidden=!s.querySelector('details:not([hidden])')
 const shown=visible()
 root.querySelector<HTMLElement>('#empty')!.hidden=shown.length>0
 statusText.textContent=!category&&!query.value?initialStatus:'검색 결과 '+shown.length+'건'
 label()
}
function clearHash(){
 if(location.hash)history.replaceState(history.state,'',location.pathname+location.search)
}
function choose(id:string){
 clearHash()
 category=id
 filter()
 if(root.getBoundingClientRect().top<0)root.querySelector('.menu')!.scrollIntoView()
}
buttons.forEach(b=>b.onclick=()=>choose(b.dataset.category!))
query.oninput=()=>{clearHash();filter()}
root.querySelector<HTMLButtonElement>('#reset')!.onclick=()=>{query.value='';choose('');query.focus()}
root.addEventListener('toggle',label,true)
expand.onclick=()=>{
 const shown=visible(),open=shown.some(r=>!r.el.open)
 for(const r of shown)r.el.open=open
 label()
}
function jump(){
 const target=document.getElementById(location.hash.slice(1))
 if(target?.id==='acceptance'){
  category='tests';query.value='';filter()
  target.scrollIntoView()
  return
 }
 if(!(target instanceof HTMLDetailsElement))return
 if(target.hidden){category='';query.value='';filter()}
 target.open=true
 target.querySelector('summary')?.focus({preventScroll:true})
 target.scrollIntoView()
}
window.addEventListener('hashchange',jump)
window.addEventListener('pageshow',()=>{filter();jump()})
root.addEventListener('click',e=>{
 const a=(e.target as Element).closest('a')
 if(a&&a.href===location.href&&a.hash)jump()
})
let collapsed:HTMLDetailsElement[]=[]
window.addEventListener('beforeprint',()=>{
 collapsed=visible().map(r=>r.el).filter(el=>!el.open)
 collapsed.forEach(el=>el.open=true)
})
window.addEventListener('afterprint',()=>collapsed.forEach(el=>el.open=false))
root.querySelector<HTMLButtonElement>('#print')!.onclick=()=>window.print()
export {}
