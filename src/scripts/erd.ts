import guide from '../data/guide.json'
import diagrams from '../data/diagrams.json'
import {parseDiagram} from './svg-policy.mjs'
import data from '../data/schema.json'
const names:Record<string,string>=data.names
const areas:Record<string,{title:string,tables:string[]}>=data.areas
const graph=document.querySelector<HTMLElement>('#graph')!
const detail=document.querySelector<HTMLElement>('#detail')!
const find=document.querySelector<HTMLInputElement>('#find')!
const table=document.querySelector<HTMLSelectElement>('#table')!
const lang=document.querySelector<HTMLSelectElement>('#language')!
const picker=document.querySelector<HTMLSelectElement>('#area-picker')!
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
function info(key:string,area:string){
 detail.replaceChildren()
 if(!key){
 add('h2','관계 살펴보기')
 add('p','전체 도면에서 테이블을 선택하거나 이름으로 검색하세요.')
 for(const k of diagrams.featured)link(k,names[k],k)
 return
 }
 const links=data.links.filter(([a,b])=>a===key||b===key)
 const cols=data.columns.filter(([a])=>a===key)
 add('h2',names[key]);add('small',key)
 const related=add('a','관련 화면 찾기') as HTMLAnchorElement
 related.className='textlink'
 related.href=import.meta.env.BASE_URL+'screens/?q='+encodeURIComponent(key)
 if(area!=='ALL'){
  const all=add('button','전체 관계에서 강조하기')
  all.onclick=()=>go({area:''})
 }
 add('h3','연결 관계 '+links.length)
 for(const [a,b,src,dst,rule] of links){
 const parent=b===key,k=parent?a:b
 link(k,(parent?'부모 · ':'자식 · ')+k,(parent?dst:src)+' → '+(parent?src:dst)+' / '+rule)
 }
 add('h3','컬럼 '+cols.length)
 for(const [,col,desc,pk,fk] of cols){
 const row=add('div',col+' ');row.className='col'
 const field=guide.columns[(key+'.'+col) as keyof typeof guide.columns]
 add('small',field[0]+' · '+(field[1]?'NULL 허용':'필수'),row)
 add('b',[pk?'PK':'',fk?'FK':''].join(' '),row);add('small',desc,row)
 }
}
async function render(){
 const q=param(),requested=q.get('table')||''
 const key=Object.hasOwn(names,requested)?requested:''
 const requestedArea=q.get('area')||'ALL',view=q.get('view')||'ko'
 let area=Object.hasOwn(areas,requestedArea)?requestedArea:'ALL'
 const messages=[]
 if(area!==requestedArea)messages.push('지원하지 않는 도면입니다. 전체 관계를 표시합니다.')
 if(requested&&!key)messages.push('테이블을 찾을 수 없습니다.')
 if(key&&!areas[area].tables.includes(key)){
  area='ALL'
  messages.push('선택한 테이블이 있는 전체 관계로 이동했습니다.')
 }
 lang.value=Object.hasOwn(diagrams.views,view)?view:'ko'
 if(view!==lang.value)messages.push('지원하지 않는 표기 방식입니다. 한글로 표시합니다.')
 const status=document.getElementById('route-status')!
 status.hidden=!messages.length
 status.textContent=messages.join(' ')
 picker.value=area
 tabs.forEach(t=>t.setAttribute('aria-pressed',String(t.dataset.area===area)))
 table.value=key;find.value=''
 const filename=area+'.'+lang.value+'.svg'
 document.querySelector('#drawing-title')!.textContent=(area==='ALL'?'':area+' · ')+areas[area].title
 document.querySelector('#drawing-description')!.textContent=area==='ALL'?'37개 테이블과 51개 외래키의 전체 연결입니다.':area==='IDX'?'영역별 테이블 구성과 통합 뷰를 한눈에 확인합니다.':area==='00'?'주요 데이터 흐름을 요약한 핵심 관계도입니다.':areas[area].tables.length+'개 테이블의 컬럼, 자료형과 참조 관계를 확인합니다.'
 document.querySelector<HTMLAnchorElement>('#drawing-source')!.href=import.meta.env.BASE_URL+'erd/'+filename

 const seq=++request
 if(loaded!==filename){
 graph.setAttribute('aria-busy','true')
 try{
 const res=await fetch(import.meta.env.BASE_URL+'erd/'+filename)
 if(!res.ok)throw Error()
 const text=await res.text()
 if(seq!==request)return
 graph.replaceChildren(parseDiagram(text));loaded=filename
 graph.closest('.viewer')!.dispatchEvent(new Event('fit'))
 }catch{if(seq===request){loaded='';graph.textContent='도면을 불러오지 못했습니다. 새로고침해 주세요.'}}
 }
 if(seq!==request)return
 graph.setAttribute('aria-busy','false')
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
 info(key,area)
 const side=detail.closest('aside')!;side.scrollTop=0
 if(area!=='ALL'&&!key){
 detail.replaceChildren();add('h2',areas[area].title)
 add('p',area==='IDX'?'목차의 테이블을 아래에서 선택해 전체 관계와 컬럼을 살펴보세요.':'도면은 확대하거나 이동할 수 있습니다. 아래 테이블을 선택하면 전체 관계도에서 연결을 강조합니다.')
 add('h3','포함 테이블 '+areas[area].tables.length)
 for(const k of areas[area].tables)link(k,names[k],k)
 }
 document.querySelector('.under p')!.textContent=area==='ALL'?'테이블을 선택하면 연결된 관계가 강조됩니다.':'확대와 이동으로 상세 속성을 확인하세요. 테이블 검색은 모든 영역에서 가능합니다.'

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
picker.onchange=()=>go({area:picker.value,table:''})
tabs.forEach(t=>t.onclick=()=>go({area:t.dataset.area!,table:''}))
document.querySelector<HTMLButtonElement>('#reset')!.onclick=()=>go({table:''})
window.addEventListener('popstate',render)
render()
