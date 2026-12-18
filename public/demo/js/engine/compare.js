const labels=['필수조건','우대조건','컬처핏']
const states=['미확인','부분 일치','충족','미충족']
const cultureStates=['미확인','일부 일치','모두 일치','불일치']
const statusName=(i,n)=>i===2?cultureStates[n]:states[n]
const sample=k=>samples.find(x=>x.id===k)
function changes(before,after){
 const lines=[]
 for(const r of after){
  const old=before.find(x=>x.id===r.id),name=jobs[r.id].company
  if(!old){lines.push([r.id,name+' · 새 추천 공고 · '+r.reason]);continue}
  if(old.reason!==r.reason)lines.push([r.id,name+' · 추천 이유 변경 · '+r.reason])
  r.groups.forEach((g,i)=>{
   const prev=old.groups[i]
   if(g.status!==prev.status)lines.push([r.id,name+' · '+labels[i]+' '+statusName(i,prev.status)+' → '+statusName(i,g.status)])
   else if(prev.count!==g.count)lines.push([r.id,name+' · '+labels[i]+' 확인 '+prev.count+' → '+g.count+'개'])
  })
 }
 for(const r of before)if(!after.some(x=>x.id===r.id))lines.push([r.id,jobs[r.id].company+' · 추천 목록에서 빠졌어요'])
 if(!lines.length&&before.some((x,i)=>after[i]?.id!==x.id))lines.push([null,'추천 순서가 달라졌어요.'])
 return lines
}

const isOpen=j=>j.due==null||j.due>=0
function target(j,p){
 return isOpen(j)&&j.role===p.role&&p.regions.some(x=>j.region.startsWith(x))&&
  (!p.min||(j.max==null?p.includeUnknown:j.max>=p.min))&&(!j.career.startsWith('경력')||p.years>=parseInt(j.career.slice(3)))
}
function opportunity(k,p){
 const list=jobs.filter(j=>target(j,p)&&j.quote[questions[k][0]])
 const skill=questions[k][0],ev=evidence(p)
 const unlocked=list.filter(j=>j.required.includes(skill)&&!ev.facts.has(skill)&&
  compare(j,ev).groups[0].items.every(item=>item.key===skill||item.status===2))
 return {list,firms:unique(list.map(j=>j.firm)),unlocked}
}
function active(p){
 return samples.filter(x=>p.docs.some(d=>x.types[d.type])&&!p.removed.includes(x.id)).concat(p.manual)
}
function records(p,key){
 return p[key]??(p.docs.some(d=>d.type==='이력서')?[certificateSample[key]]:[])
}
function evidence(p){
 const facts=new Map(),skills=new Map(),rows=active(p).filter(x=>!p.excluded.includes(x.id))
 function add(k,id){
  if(!facts.has(k))facts.set(k,[])
  facts.get(k).push(id)
 }
 for(const x of rows){
  const a=p.answers[x.id]
  if(x.team&&a?.measure)add('measure',x.id)
  if(x.id==='map'&&a?.before)add('성능 분석',x.id)
  if(x.id==='paper'&&a?.note)add('데이터 검증',x.id)
  if(x.team&&!a?.build)continue
  for(const k of p.tasks[x.id]?.skills??Object.keys(x.skills)){
   const v=skills.get(k)||{refs:[],base:0}
   v.refs.push(x)
   if(!x.team)v.base=Math.max(v.base,Object.hasOwn(x.skills,k)?x.skills[k]:0)
   const suggestion=a?.assessment
   if(suggestion?.skill===k&&suggestion.level>=v.base&&suggestion.level<=4&&suggestion.level>0){
    v.base=suggestion.level
    v.conversation=suggestion
   }
   skills.set(k,v)
   add(k,x.id)
  }
 }
 for(const [k,v] of skills){
  v.names=unique(v.refs.map(x=>x.name))
  v.basis=JSON.stringify(v.refs.map(x=>x.id).sort())
  const edit=Object.hasOwn(p.levels,k)?p.levels[k]:null
  v.stale=!!edit&&edit.basis!==v.basis
  v.edited=!!edit&&!v.stale
  v.level=v.edited?edit.value:v.base
 }
 if(records(p,'cert').some(c=>c.trim().toUpperCase()==='SQLD'))add('SQLD','cert')
 return {facts,skills,rows,p}
}
function compare(j,{facts,rows,p}){
 function group(keys,kind){
  const items=keys.map(key=>{
   let ref=kind===2&&key!=='measure'?(rows.some(x=>x.id===key)?[key]:null):facts.get(key)
   // The performance preference needs evidence beyond simply adding the Redis tag.
   if(kind===1&&key==='Redis'&&j.quote[key]?.includes('성능 개선')){
    ref=ref?.includes('cache')&&p.answers.cache?.measure?['cache']:null
   }
   const years=key.match(/^경력 (\d+)년/)
   const status=years?(p.years>=+years[1]?2:3):ref?2:0
   return {key,ref,status}
  })
  const count=items.filter(x=>x.status===2).length
  return {items,count,status:items.some(x=>x.status===3)?3:!items.length&&kind===0?2:!count?0:count===items.length?2:1}
 }
 const groups=[group(j.required,0),group(j.preferred,1),group(j.culture?.[1]||[],2)]
 const [req,plus,fit]=groups
 const focus=['order','review','cache','map'][j.id]
 const matches=req.items.filter(x=>x.status===2).map(x=>x.key)
 const metric=j.id===3&&facts.has('성능 분석')&&p.answers.map?.before>p.answers.map?.after
 const reason=metric?'동네지도 조회 시간 '+rateText(p.answers.map)+' 경험이 조회 API 업무와 연결돼요.':
  focus&&rows.some(x=>x.id===focus)&&(!p.tasks[focus]?.skills||matches.length)&&
   (focus!=='cache'||facts.get('Redis')?.includes('cache'))?j.reason:
   matches.length?matches.join(' · ')+' 항목이 필수조건과 일치해요.':'확인된 필수조건이 없어요.'
 return {id:j.id,groups,reason,order:[plus.count/(plus.items.length||1),-j.id]}
}
// Illustrative ordering only. No proficiency scores or production weights.
function recommend(p){
 const ev=evidence(p)
 return jobs.filter(j=>target(j,p)).map(j=>compare(j,ev)).filter(r=>r.groups[0].status===2)
 .sort((a,b)=>{for(let i=0;i<a.order.length;i++){const d=b.order[i]-a.order[i];if(d)return d}return 0}).slice(0,3)
}
function rateText({before,after}){
 const n=(before-after)/before*100
 return n===0?'변화 없음':Math.abs(+n.toFixed(2))+'% '+(n>0?'감소':'증가')
}
