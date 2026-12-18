import data from '../data/schema.json'
const names:Record<string,string>=data.names
const graph=document.querySelector<HTMLElement>('#graph')!
const detail=document.querySelector<HTMLElement>('#detail')!
const find=document.querySelector<HTMLInputElement>('#find')!
const table=document.querySelector<HTMLSelectElement>('#table')!
const lang=document.querySelector<HTMLSelectElement>('#language')!
const tabs=[...document.querySelectorAll<HTMLButtonElement>('[data-area]')]
let request=0,loaded=''
const param=()=>new URLSearchParams(location.search)
function go(changes:Record<string,string>){
 const q=param()
 for(const [k,v] of Object.entries(changes)){if(v)q.set(k,v);else q.delete(k)}
 const url=location.pathname+(q.size?'?'+q:'')
 if(url!==location.pathname+location.search)history.pushState(null,'',url)
 render()
}
function select(key:string){find.value='';go({table:key,area:''})}
function add(tag:string,label:string,parent:HTMLElement=detail){
 const el=document.createElement(tag);el.textContent=label;parent.append(el);return el
}
function link(key:string,label:string,desc=''){
 const b=add('button',label)
 if(desc)add('small',desc,b)
 b.onclick=()=>select(key)
}
function info(key:string){
 detail.replaceChildren()
 if(!key){
 add('h2','관계 살펴보기')
 add('p','전체 도면에서 테이블을 선택하거나 이름으로 검색하세요.')
 for(const k of ['project_skill','posting_condition','condition_result','fact_evidence'])link(k,names[k],k)
 return
 }
 const links=data.links.filter(([a,b])=>a===key||b===key)
 const cols=data.columns.filter(([a])=>a===key)
 add('h2',names[key]);add('small',key)
 add('h3','연결 관계 '+links.length)
 for(const [a,b,src,dst,rule] of links){
 const parent=b===key,k=parent?a:b
 link(k,(parent?'부모 · ':'자식 · ')+k,(parent?dst:src)+' → '+(parent?src:dst)+' / '+rule)
 }
 add('h3','컬럼 '+cols.length)
 for(const [,col,desc,pk,fk] of cols){
 const row=add('div',col+' ');row.className='col'
 add('b',[pk?'PK':'',fk?'FK':''].join(' '),row);add('small',desc,row)
 }
}
async function render(){
 const q=param(),requested=q.get('table')||''
 const key=Object.hasOwn(names,requested)?requested:''
 const area=q.get('area')==='05'?'05':'ALL'
 const view=q.get('view')||'ko'
 lang.value=['en','physical'].includes(view)?view:'ko'
 tabs.forEach(t=>t.setAttribute('aria-pressed',String(t.dataset.area===area)))
 table.value=key;find.value=''
 const filename=area+'.'+lang.value+'.svg'
 const seq=++request
 if(loaded!==filename){
 try{
 const res=await fetch(import.meta.env.BASE_URL+'erd/'+filename)
 if(!res.ok)throw Error()
 const text=await res.text()
 if(seq!==request)return
 const svg=new DOMParser().parseFromString(text,'image/svg+xml').documentElement
 if(svg.localName!=='svg')throw Error()
 graph.replaceChildren(document.importNode(svg,true));loaded=filename
 graph.closest('.viewer')!.dispatchEvent(new Event('fit'))
 }catch{if(seq===request){loaded='';graph.textContent='도면을 불러오지 못했습니다. 새로고침해 주세요.'}}
 }
 const related=new Set([key])
 graph.querySelectorAll<SVGGElement>('[data-fk]').forEach(g=>{
 const {p,c}=g.dataset,on=!!key&&(p===key||c===key)
 if(on){related.add(p!);related.add(c!)}
 g.classList.toggle('muted',!!key&&!on);g.classList.toggle('selected',on)
 })
 graph.querySelectorAll<SVGGElement>('[data-table]').forEach(g=>{
 const k=g.dataset.table!
 g.classList.toggle('muted',!!key&&!related.has(k));g.classList.toggle('selected',k===key)
 g.setAttribute('aria-label',g.textContent||names[k]);g.setAttribute('aria-pressed',String(k===key))
 g.onclick=()=>select(k);g.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();select(k)}}
 })
 info(key)
 const side=detail.closest('aside')!;side.scrollTop=0
 if(area==='05'){
 detail.replaceChildren();add('h2','업무와 역량');add('p','상세도에서 각 업무의 소유자와 기술 연결을 확인하세요. 아래 항목을 선택하면 전체 관계도로 이동합니다.')
 for(const k of ['project','project_task','project_skill','user_skill']) link(k,names[k],k)
 }
 document.querySelector('.under p')!.textContent=area==='05'?'상세도 안에서 스크롤해 업무와 기술 컬럼을 확인하세요.':'테이블을 선택하면 연결된 관계가 강조됩니다.'
}
find.oninput=()=>{
 const v=find.value.trim().toLowerCase()
 if(!v){render();return}
 detail.replaceChildren()
 const results=Object.keys(names).filter(k=>(k+names[k]).toLowerCase().includes(v)||data.columns.some(([id,col,text])=>id===k&&(col+text).toLowerCase().includes(v)))
 add('h3','검색 결과 '+results.length+'건')
 results.forEach(k=>link(k,names[k],k))
}
find.onkeydown=e=>{if(e.key==='Enter')detail.querySelector('button')?.click()}
table.onchange=()=>select(table.value)
lang.onchange=()=>go({view:lang.value})
tabs.forEach(t=>t.onclick=()=>go({area:t.dataset.area!,table:''}))
document.querySelector<HTMLButtonElement>('#reset')!.onclick=()=>select('')
window.addEventListener('popstate',render)
render()

