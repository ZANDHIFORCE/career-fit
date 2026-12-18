// Compare the active profile and the candidate, not just the last chat turn.
function profileDelta(before,after){
 const groups=[]
 const group=(title,edit='')=>{
  const rows=[]
  groups.push({title,edit,rows})
  return (label,from,to)=>{if((from||'')!==(to||''))rows.push({label,from,to})}
 }
 const tasks=p=>new Map(active(p).map(x=>[x.id,x]))
 const old=tasks(before),next=tasks(after),a=evidence(before),b=evidence(after)
 const taskName=(p,x)=>p.tasks[x.id]?.task||(x.team?'상품 조회 캐시 개선':x.task)
 const deltaSet=(add,label,x,y)=>{
  const minus=x.filter(t=>!y.includes(t)),plus=y.filter(t=>!x.includes(t))
  if(minus.length)add(label+' 제외',minus.join(' · '),'')
  if(plus.length)add(label+' 추가','',plus.join(' · '))
 }
 for(const id of unique([...next.keys(),...old.keys()])){
  const x=old.get(id),y=next.get(id),row=y||x
  const add=group(row.name+' · '+taskName(y?after:before,row),y&&questions[id]&&!after.excluded.includes(id)?id:'')
  if(!y){add('업무 제외',taskName(before,x),'');continue}
  if(!x)add('업무 추가','',y.period||'새 업무')
  else{
   add('프로젝트',x.name,y.name)
   add('기간',x.period,y.period)
   add('업무명',taskName(before,x),taskName(after,y))
  }
  add('추천에 포함',before.excluded.includes(id)?'제외':'포함',after.excluded.includes(id)?'제외':'포함')
  const prev=before.answers[id],ans=after.answers[id]
  if(ans&&!ans.skip){
   if(id==='cache'){
    add('담당 역할',prev?.role||'미확인',ans.role||'미확인')
    add('세부 업무',prev?.part||prev?.note||'',ans.part||ans.note||'')
    add('성능 측정',prev?.measure?'참여':'',ans.measure?'참여':'')
   }else add(id==='map'?'응답 시간':'내 답변',prev&&!prev.skip?answerText(prev):'',answerText(ans))
  }
  deltaSet(add,'기술',x?techTags(before,x):[],techTags(after,y))
 }
 const skill=group('기술별 숙련도')
 for(const k of unique([...a.skills.keys(),...b.skills.keys()])){
  if(collaborationSkills.has(k))continue
  const u=a.skills.get(k),v=b.skills.get(k)
  if(!u&&!v)continue
  skill(k,u?levels[u.level]:'',v?levels[v.level]:'')
 }
 const prefs=group('기본 정보와 희망 조건')
 const salary=p=>p.min?p.min.toLocaleString('ko-KR')+'만 원 이상':'연봉 무관'
 prefs('이름',before.name,after.name)
 prefs('직무',before.role,after.role)
 prefs('지역',[...before.regions].sort().join(' · '),[...after.regions].sort().join(' · '))
 prefs('경력',before.years+'년',after.years+'년')
 prefs('희망 연봉',salary(before),salary(after))
 const credentials=group('자격증과 어학 성적')
 for(const key of ['cert','language'])deltaSet(credentials,key==='cert'?'자격증':'어학 성적',records(before,key),records(after,key))
 const docs=group('분석 자료')
 deltaSet(docs,'자료',before.docs.map(x=>x.name),after.docs.map(x=>x.name))
 return groups.filter(g=>g.rows.length)
}
function changeRows(groups,editable=false){
 return groups.map(g=>`<div class="changeGroup">
  <div class="spread"><h3>${esc(g.title)}</h3>${editable&&g.edit?btn('chatAt','답변 수정',g.edit):''}</div>
  ${g.rows.map(({label,from,to})=>`<div class="changeRow"><span>${esc(label)}</span><div>
   ${from?`<span class="was">${esc(from)}</span>`:''}
   ${from&&to?'<span class="to">→</span>':''}
   ${to?`<strong>${esc(to)}</strong>`:'<span class="removed">제외</span>'}</div></div>`).join('')}
 </div>`).join('')
}
function exclusionReason(j,p){
 if(!isOpen(j))return '모집이 마감됐어요.'
 if(j.role!==p.role)return '희망 직무가 달라졌어요.'
 if(!p.regions.some(x=>j.region.startsWith(x)))return '희망 지역에 포함되지 않아요.'
 if(j.max&&j.max<p.min)return '공고의 연봉 상한이 희망 연봉보다 낮아요.'
 if(!target(j,p))return '경력 조건을 충족하지 않아요.'
 const missing=compare(j,evidence(p)).groups[0].items.filter(x=>x.status!==2)
 return missing.length?'필수조건 미확인 · '+missing.map(x=>x.key).join(', '):'다른 공고의 순위가 올라 상위 3건에서 빠졌어요.'
}
function recommendationDelta(before,after,p){
 const newly=[],updated=[],lost=[]
 for(const [index,r] of after.entries()){
  const prior=before.findIndex(v=>v.id===r.id),old=before[prior]
  if(!old){newly.push(r);continue}
  const lines=[]
  let improved=false
  if(old.groups){
   r.groups.forEach((g,i)=>{
    const prev=old.groups[i]
    const explain=group=>statusName(i,group.status)
    if(prev.status!==g.status)lines.push([labels[i],explain(prev),explain(g)])
    else if(prev.count!==g.count)lines.push([labels[i],prev.count+'개',g.count+'개'])
    else if(g.items.some((item,n)=>prev.items[n]?.status!==item.status)){
     const list=group=>group.items.filter(v=>v.status===2).map(v=>v.key).join(', ')
     lines.push([labels[i],list(prev),list(g)])
    }
    if(g.count>prev.count)improved=true
   })
   if(old.reason!==r.reason)lines.push(['추천 이유','',r.reason])
  }
  if(prior!==index)lines.push(['추천 순위',prior+1+'위',index+1+'위'])
  if(lines.length)updated.push({id:r.id,improved,lines})
 }
 for(const old of before)if(!after.some(r=>r.id===old.id))lost.push({id:old.id,reason:exclusionReason(jobs[old.id],p)})
 return {newly,updated,lost,count:after.length,previous:before.length}
}
function summarySkill(p,k,skills,shown){
 const a=p.answers[k],hint=a?.assessment
 if(!hint)return assessmentView(p,k)
 const v=skills.get(hint.skill)
 if(!v?.refs.some(x=>x.id===k))return ''
 if(shown.has(hint.skill))return assessmentView(p,k)
 shown.add(hint.skill)
 const skill=esc(hint.skill)
 return `<section class="chatAssessment skillCheck">
 <div class="spread"><h3>${skill} 숙련도</h3><span class="proposal">AI 제안　<strong>${skill} · ${levels[hint.level]}</strong> · 데모 예시</span></div>
 <p>${esc(hint.reason)}</p>
 <div class="skillOptions" role="group" aria-label="${skill} 숙련도 변경">
 ${[1,2,3,4,0].map(i=>`<button type="button" data-do="level" data-id="${skill}" data-value="${i}" aria-pressed="${i===v.level}" title="${levelGuide[i]}">${i===v.level?'<span aria-hidden="true">✓</span> ':''}${levels[i]}</button>`).join('')}
 </div>
 <div class="spread skillHelp"><span role="status"><b>${v.edited?'직접 수정':v.level===hint.level?'AI 제안':'전체 경험 기준'} · ${levels[v.level]}</b>　${levelGuide[v.level]}</span>
 ${v.edited?btn('resetLevel',v.base===hint.level?'AI 제안으로 되돌리기':'직접 수정 취소',hint.skill):''}</div>
 <details><summary>판단 근거가 된 내 답변</summary>${(hint.quotes||a.messages||[]).map(t=>'<p>'+esc(t)+'</p>').join('')}</details>
 </section>`
}
function summaryView(p,chat){
 const groups=profileDelta(state.live,p),diff=recommendationDelta(state.result,recommend(p),p)
 const keys=available(p),answers=keys.filter(id=>p.answers[id]&&!p.answers[id].skip)
 const skipped=keys.filter(id=>p.answers[id]?.skip),next=pending()[0]
 const skills=evidence(p).skills,shown=new Set()
 const checks=answers.map(k=>summarySkill(p,k,skills,shown)).join('')
 // Keep other proficiency changes, including removals, in the regular diff.
 const rest=groups.map(g=>g.title==='기술별 숙련도'?{...g,rows:g.rows.filter(r=>!shown.has(r.label))}:g).filter(g=>g.rows.length)
 const title=answers.length?'대화로 정리한 내 역량':chat?(keys.length?'추가 질문이 끝났어요':'지금은 추가 질문이 없어요'):'프로필 변경 내용'
 const summary=`<div class="summaryIntro"><span class="aiMark">${spark}</span><div><h2>${title}</h2>
 <p>${skipped.length?'건너뜀 '+skipped.length+'개　':''}${state.draft?(shown.size?'숙련도가 다르다면 원하는 단계를 눌러 바꾸세요.':'저장 전에는 프로필과 홈 추천이 그대로예요.'):'현재 프로필에 저장된 내용이에요.'}</p></div>
 ${btn('step','전체 역량 보기',1)}</div>
 <div class="summaryBody">
 ${checks}
 ${changeRows(rest,true)||(!groups.length?'<p class="quiet">현재 적용한 역량과 달라진 내용이 없어요.</p>':'')}
 ${next?`<button type="button" class="nextExperience" data-do="chatAt" data-id="${esc(next)}"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M5 4h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-8l-6 4v-4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z"/><path d="M7 9h10M7 13h6"/></svg><span>다음 경험 이야기하기 · ${esc(sample(next).name)}<small>지금까지 정리한 내용은 그대로 두고 대화를 이어가요.</small></span>${arrow}</button>`:''}
 ${keys.length?`<details class="answerHistory"><summary>전체 답변 확인 및 수정</summary>${keys.map(id=>`<div class="spread"><span>${sample(id).name} · ${esc(p.answers[id]?answerText(p.answers[id]):'미응답')}${p.answers[id]?.messages?.map(t=>'<br>'+esc(t)).join('')||''}</span>${btn('chatAt',p.answers[id]&&!p.answers[id].skip?'수정':'답하기',id)}</div>`).join('')}</details>`:''}
 </div>
 <div class="forecast"><div class="spread"><h3>${state.draft?'저장 후 예상 추천 공고':'현재 추천 공고'}</h3><strong>${diff.previous===diff.count?diff.count+'건':diff.previous+'건 → '+diff.count+'건'}</strong></div>
 ${diff.newly.map(r=>`<p class="gain">＋ ${jobs[r.id].company} · ${jobs[r.id].title}</p>`).join('')}
 ${diff.lost.map(r=>`<p>제외 · ${jobs[r.id].company}　${esc(r.reason)}</p>`).join('')}
 ${diff.updated.length?`<details><summary>기존 추천 ${diff.updated.length}건의 순위와 조건 변화</summary>${diff.updated.map(r=>`<p>${jobs[r.id].company} · ${r.lines.map(([l,a,b])=>l+' '+(a?esc(a)+' → ':'')+esc(b)).join(' / ')}</p>`).join('')}</details>`:''}
 ${!diff.newly.length&&!diff.lost.length&&!diff.updated.length?'<p>기존 추천과 조건 판정은 그대로예요.</p>':''}</div>
 <div class="bar-actions">${state.draft?btn('discard','수정 내용 버리기')+primary('apply','프로필 저장하고 추천 변화 보기 '+arrow):primary('home','맞춤 추천 보기 '+arrow)}</div>`
 return `<article class="sheet changeSummary">${summary}</article>`
}
function outcomeView(){
 const receipt=state.receipt
 const d=recommendationDelta(receipt?.before||state.previous.map(id=>({id})),state.result,state.live)
 const better=d.updated.filter(x=>x.improved).length
 const headline=!d.count?'현재 조건에 맞는 추천 공고가 없어요':d.newly.length?'새로운 추천 공고가 '+d.newly.length+'건 있어요':d.lost.length?'추천 공고가 '+d.lost.length+'건 줄었어요':better?'기존 공고의 충족 조건이 늘었어요':d.updated.length||(!receipt&&state.diff.length)?'추천 변화를 확인해 보세요':'추천 결과는 그대로예요'
 const title=(j,kind)=>`<div class="resultJob">${logo(j.firm)}<div><small>${j.company} · ${due(j)}</small><h3>${j.title}</h3></div>
 ${kind?`<span class="newBadge">${kind}</span>`:''}${btn('detail','상세 보기 →',j.id)}</div>`
 const groups=receipt?.changes||[]
 const addedSkills=receipt?.addedSkills||[]
 const relevant=d.newly.flatMap(r=>jobs[r.id].required.filter(k=>addedSkills.includes(k)))
 const info=relevant.length?unique(relevant).join(' · ')+' 사용 경험이 추가돼 새 공고의 필수조건을 충족했어요.':'적용한 역량과 희망 조건을 기준으로 다시 비교했어요.'
 const legacyNotes=id=>!receipt?state.diff.filter(([job])=>job===id).map(([,s])=>s.replace(jobs[id].company+' · ','')):[]
 for(const r of state.result){
  if(!state.previous.includes(r.id))continue
  const notes=legacyNotes(r.id)
  if(!notes.length)continue
  let row=d.updated.find(x=>x.id===r.id)
  if(!row){row={id:r.id,lines:[]};d.updated.push(row)}
  for(const note of notes)row.lines.unshift(['조건 변화','',note])
 }
 return `<article class="sheet outcome">
 <div class="doneHead"><span class="doneLabel">✓　추천 반영 완료</span><h1>${headline}</h1>
 <p>${!d.count?'희망 조건을 조정하거나 전체 공고에서 필요한 경험을 확인해 보세요.':esc(info)}</p></div>
 <div class="resultMetrics">
 <div><span>맞춤 추천 공고</span><strong>${d.previous}건 <span>→</span> ${d.count}건</strong></div>
 <div><span>신규 추천</span><strong>${d.newly.length}건</strong></div>
 <div><span>${receipt?'조건이 개선된 공고':'추천에서 제외'}</span><strong>${receipt?better:d.lost.length}건</strong></div></div>
 ${d.newly.length?`<section><h2>새롭게 추천된 공고</h2>${d.newly.map(r=>`<div class="resultItem added">
 ${title(jobs[r.id],'NEW')}<p>${esc(r.reason)}</p>
 <div class="conditionLine">${r.groups.map((g,i)=>`<span>${catalogMark(g.status,i===2)} ${listLabels[i]} · ${matchText(i,g)}</span>`).join('')}</div></div>`).join('')}</section>`:''}
 ${d.updated.length?`<section><h2>기존 추천의 변화</h2>
 ${d.updated.map(item=>`<div class="resultItem">${title(jobs[item.id])}
 ${item.lines.map(([l,a,b])=>`<div class="changeRow"><span>${l}</span><div>${a?`<span class="was">${esc(a)}</span><span class="to">→</span>`:''}<strong>${esc(b)}</strong></div></div>`).join('')}</div>`).join('')}
 </section>`:''}
 ${d.lost.length?`<section><h2>추천에서 빠진 공고</h2>${d.lost.map(item=>`<div class="resultItem">${title(jobs[item.id])}<p>${esc(item.reason)}</p></div>`).join('')}</section>`:''}
 ${groups.length?`<section><h2>이번에 반영한 내용</h2><div class="appliedTags">${groups.flatMap(g=>g.rows).slice(0,5).map(r=>`<span>${esc(r.label)} · ${esc((r.to||r.from).length>42?(r.to||r.from).slice(0,42)+'…':r.to||r.from)}</span>`).join('')}</div><details><summary>전체 변경 내역</summary>${changeRows(groups)}</details></section>`:''}
 <div class="bar-actions">${btn('step',d.count?'내 역량 보기':'희망 조건 수정',1)}${d.count?primary('changed','맞춤 추천 전체 보기 '+arrow):primary('jobs','전체 공고 둘러보기 '+arrow)}</div></article>`
}
