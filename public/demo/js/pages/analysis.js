const stepNames=['자료 등록','분석 결과','AI 추가 질문']
function goStep(n,question=null){
 if(n&&!state.draft&&!active(state.live).length)n=0
 chatEdit=question
 state.step=n
 persist()
 navigate('analysis')
}
function runAnalysis(fail=false){
 if(!state.sources.length)return notify('자료를 먼저 등록해 주세요.')
 busy('AI 역량 분석 중',['자료와 출처 확인','중복 프로젝트 통합','기술과 성과 정리','추가 질문 생성'],()=>{
  if(fail)return modal('분석을 완료하지 못했어요','<p>실패 상황 체험입니다. 등록 자료와 이전 추천은 유지했어요.</p>'+primary('run','다시 시도'))
  state.draft=withDocs(current(),state.sources)
  state.undo=null
  goStep(1)
 })
}
function analysis(){
 const p=current(),step=state.step
 const ready=!!state.draft||active(p).length>0
 if(step===4)return outcomeView()
 const rail=step===0?`<h3>처음이라면</h3><p>예시 자료를 한 번에 등록한 뒤 분석해 보세요.</p><p>같은 프로젝트를 합치고 팀 성과와 개인 역할을 나눠 보여드려요.</p>
 <small>새 분석 결과는 검토 후 적용돼요. 기존 근거를 삭제하면 즉시 추천에서 제외돼요.</small>
 ${state.sources.length?btn('fail','분석 실패 상황 체험'):''}`:preview(p)
 let body
 if(step===0)body=`<h2>분석할 자료 ${state.sources.length}건</h2><p class="hint">가상 자료를 선택해 분석 과정을 체험하세요. 실제 자료를 읽거나 전송하지 않습니다.</p>
 <div class="intake"></div><div class="bar-actions">${ready?btn('step','기존 결과 보기',1):''}
 <button class="primary" data-do="run" ${state.sources.length?'':'disabled'}>${ready?'다시 분석하기':'AI 분석 시작'}</button></div>`
 if(step===1)body=resumeView(p)
 if(step===2)body=chatView(p)
 if(step===3)body=summaryView(p,false)
 const content=step?body:`<div class="workspace"><div class="sheet">${body}</div><aside class="rail" id="preview">${rail}</aside></div>`
 return titleBlock('AI 역량 분석')+`<div class="steps">${stepNames.map((t,i)=>`<button data-do="step" data-id="${i}" ${(step===3&&available(p).some(k=>p.answers[k])?2:step===3?1:step)===i?'aria-current="step"':''} ${!ready&&i?'disabled':''}>${i+1} ${t}</button>`).join('')}</div>${content}`
}
