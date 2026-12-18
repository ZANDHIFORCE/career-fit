const key='career-fit.preview.1'
const clone=structuredClone
function initial(empty=false){
 const docs=empty?[]:[{id:'resume',type:'이력서',name:'모아마켓 이력서.pdf'},{id:'git',type:'GitHub',name:'모아마켓 예시 저장소'},{id:'other',type:'기타',name:'동네지도 회고'}]
 const live={name:'샘플',role:'백엔드',regions:['서울','경기'],min:4000,years:0,docs,manual:[],removed:[],excluded:[],answers:{},tasks:{},levels:{}}
 return {version:2,live,sources:clone(docs),draft:null,step:0,result:recommend(live),saved:[],diff:[],previous:[],signed:true,account:{target:'',consent:false}}
}
// Validate references before any stored values reach the views.
function validSession(data){
 const object=x=>x!==null&&typeof x==='object'&&!Array.isArray(x)
 const text=x=>typeof x==='string'
 const list=(xs,test)=>Array.isArray(xs)&&xs.every(test)
 const strings=xs=>list(xs,text)
 const distinct=xs=>new Set(xs).size===xs.length
 const job=id=>Number.isInteger(id)&&jobs[id]?.id===id
 const ids=xs=>list(xs,job)&&distinct(xs)
 const sources=[...initial().sources,{id:'paper',type:'논문',name:'거래 내역 검증 연구 예시'}]
 const docs=(xs,of)=>list(xs,x=>of.some(d=>d.id===x?.id&&d.type===x.type&&d.name===x.name))&&distinct(xs.map(x=>x.id))
 function profile(p){
  if(!object(p)||!text(p.name)||!rolesList.includes(p.role)||!list(p.regions,x=>regionsList.includes(x))||!p.regions.length||
     !Number.isFinite(p.min)||!Number.isFinite(p.years)||!docs(p.docs,data.sources)||
     ![p.cert,p.language].every(x=>x==null||strings(x))||
     !list(p.manual,x=>x?.manual===true&&text(x.id)&&/^[a-f0-9-]{36}$/i.test(x.id)&&text(x.task)&&text(x.name)&&object(x.skills))||
     !list(p.removed,id=>samples.some(x=>x.id===id))||!distinct(p.removed)||
     ![p.answers,p.tasks,p.levels].every(object))return false
  const activeIds=active(p).map(x=>x.id)
  if(!distinct(activeIds)||!list(p.excluded,id=>activeIds.includes(id))||
     !Object.entries(p.tasks).every(([id,x])=>activeIds.includes(id)&&object(x)&&(x.skills==null||strings(x.skills))&&(x.task==null||text(x.task)))||
     !Object.entries(p.answers).every(([id,x])=>activeIds.includes(id)&&object(x)&&(x.messages==null||strings(x.messages))&&
      (!x.assessment||[1,2,3,4].includes(x.assessment.level)&&strings(x.assessment.quotes||x.messages)))||
     !Object.values(p.levels).every(x=>[1,2,3,4].includes(x?.value)&&text(x.basis)))return false
  evidence(p)
  return true
 }
 const results=xs=>list(xs,r=>job(r?.id)&&text(r.reason)&&r.groups?.length===3&&
  list(r.groups,g=>Number.isInteger(g?.count)&&[0,1,2,3].includes(g.status)&&
   list(g.items,x=>text(x?.key)&&[0,1,2,3].includes(x.status)&&(x.ref==null||strings(x.ref)))))&&distinct(xs.map(r=>r.id))
 const receipt=data.receipt
 return docs(data.sources,sources)&&profile(data.live)&&[data.draft,data.undo].every(p=>p==null||profile(p))&&
  ids(data.saved)&&results(data.result)&&typeof data.signed==='boolean'&&[0,1,2,3,4].includes(data.step)&&
  ['','테스트 계정 A','테스트 계정 B'].includes(data.account?.target)&&typeof data.account.consent==='boolean'&&
  (data.version===1||ids(data.previous)&&list(data.diff,x=>Array.isArray(x)&&(x[0]===null||job(x[0]))&&text(x[1])))&&
  (receipt==null||results(receipt.before)&&strings(receipt.addedSkills)&&
   list(receipt.changes,g=>text(g?.title)&&list(g.rows,r=>text(r?.label))))
}
function read(){
 try{
  const data=JSON.parse(sessionStorage.getItem(key))
  if([1,2].includes(data?.version)&&validSession(data)){
   const next=recommend(data.live)
   if(data.version===1){
    data.previous=data.result.map(r=>r.id)
    data.diff=changes(data.result,next)
    data.version=2
    data.result=next
    try{sessionStorage.setItem(key,JSON.stringify(data))}catch{}
   }else{
    if(JSON.stringify(data.result.map(r=>r.id))!==JSON.stringify(next.map(r=>r.id)))return initial()
    data.result=next
   }
   return data
  }
 }catch{}
 return initial()
}
let state=read(),highlights=[]
const current=()=>state.draft||state.live
function persist(){

 try{sessionStorage.setItem(key,JSON.stringify(state));return true}
 catch{notify('브라우저 저장이 차단돼 이 탭에서만 유지돼요.');return false}
}
function applyProfile(p,canUndo=false,receipt=null){
 state.receipt=receipt
 if(!receipt&&state.step===4)state.step=1
 const before=state.result
 state.previous=before.map(r=>r.id)
 state.undo=canUndo?state.live:null
 state.live=p
 state.result=recommend(p)
 state.diff=changes(before,state.result)
 highlights=state.diff.map(x=>x[0])
 persist()
}
function withDocs(p,docs){
 return pruneProfile({...clone(p),docs:clone(docs)})
}
function pruneProfile(next){
 const ids=active(next).map(x=>x.id)
 for(const prop of ['answers','tasks'])for(const id of Object.keys(next[prop]))if(!ids.includes(id))delete next[prop][id]
 next.excluded=next.excluded.filter(id=>ids.includes(id))
 const ev=evidence(next)
 for(const k of Object.keys(next.levels))if(!ev.skills.has(k))delete next.levels[k]
 return next
}
function changeSources(docs,feedback,type){
 const removed=state.sources.some(d=>!docs.some(x=>x.id===d.id))
 if(removed&&!confirm('삭제한 자료만 근거로 삼은 경험과 답변은 추천에서 바로 제외돼요. 삭제할까요?'))return
 state.sources=docs
 if(removed){
  state.receipt=null
  state.undo=null
  if(state.draft)state.draft=withDocs(state.draft,state.draft.docs.filter(d=>docs.some(x=>x.id===d.id)))
  const keep=state.live.docs.filter(d=>docs.some(x=>x.id===d.id))
  if(keep.length!==state.live.docs.length)applyProfile(withDocs(state.live,keep))
 }
 persist()
 render()
 if(type&&$('.intake-type')){
  $('.intake-type').value=type
  $('.intake-type').dispatchEvent(new Event('change'))
 }
 if(removed)notify('남은 근거로 다시 비교했어요.')
 else if(feedback)notify(feedback.text)
}
