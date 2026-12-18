const key='career-fit.preview.1'
const clone=structuredClone
function initial(empty=false){
 const docs=empty?[]:[{id:'resume',type:'이력서',name:'모아마켓 이력서.pdf'},{id:'git',type:'GitHub',name:'모아마켓 예시 저장소'},{id:'other',type:'기타',name:'동네지도 회고'}]
 const live={name:'샘플',role:'백엔드',regions:['서울','경기'],min:4000,years:0,docs,manual:[],removed:[],excluded:[],answers:{},tasks:{},levels:{}}
 return {version:2,live,sources:clone(docs),draft:null,step:0,result:recommend(live),saved:[],diff:[],previous:[],signed:true,account:{target:'',consent:false}}
}
function read(){
 try{
  const data=JSON.parse(sessionStorage.getItem(key))
  if([1,2].includes(data?.version)&&Array.isArray(data.result)&&Array.isArray(data.saved)&&data.live&&data.sources){
   evidence(data.live)
   if(data.draft)evidence(data.draft)
   if(data.version===1){
    data.previous=data.result.map(r=>r.id)
    const next=recommend(data.live)
    data.diff=changes(data.result,next)
    data.result=next
    data.version=2
    try{sessionStorage.setItem(key,JSON.stringify(data))}catch{}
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
