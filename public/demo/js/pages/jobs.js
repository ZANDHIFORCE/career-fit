let filters={},filtersOpen=false
function listing(rows){
 if(rows.length&&page==='home')return `<div class="homeCards">${rows.map(homeCard).join('')}</div>`
 if(rows.length)return `<div class="list catalogRows">
  <div class="catalogHead" aria-hidden="true"><span>채용 정보</span><span>마감</span>${listLabels.map(label=>`<span>${label}</span>`).join('')}<span>저장</span></div>
  ${rows.map(jobRow).join('')}</div>`
 const saved=page==='saved'
 return `<div class="sheet empty"><h3>${saved?'아직 저장한 공고가 없어요.':page==='home'?'추천할 공고가 없어요.':'조건에 맞는 공고가 없어요.'}</h3><p>${saved?'관심 있는 공고의 북마크를 눌러 보세요.':page==='home'?'자료를 추가하거나 희망 조건을 확인해 보세요.':'검색어나 필터를 바꿔 보세요.'}</p>${page==='jobs'?btn('clear','검색 조건 초기화'):btn('jobs','전체 공고 둘러보기 →')}</div>`
}
function home(){
 return hero()+`<section class="recommendations"><div class="heading"><h1>${esc(state.live.name)}님을 위한 추천 공고 <b>${state.result.length}</b></h1><button data-do="criteria">추천 기준 <span>ⓘ</span></button></div>
 ${state.draft?'<p class="hint">저장된 추천을 보고 있어요. '+btn('step','이어서 검토',1)+'　'+btn('discard','검토본 폐기')+'</p>':''}
 ${highlights.length?btn('diff','추천 변경 이유 보기 →','','delta'):''}
 ${listing(state.result)}${state.result.length?`<button class="more" data-do="jobs">전체 공고 보기 ${arrow}</button>`:''}</section>`
}
function select(name,label,items,value='',all=true){
 return `<select aria-label="${label}" name="${name}">${all?'<option value="">'+label+'</option>':''}${items.map(x=>`<option ${x===value?'selected':''}>${esc(x)}</option>`).join('')}</select>`
}
function catalog(){
 if(page==='saved')return titleBlock('저장한 공고','모집이 끝난 공고도 저장 목록에서 다시 확인할 수 있어요.')+listing(state.saved.map(id=>result(jobs[id])))
 const opt=(key,title,list)=>select(key,title,list,filters[key])
 return titleBlock('채용 공고')+`<form id="filters" class="sheet"><div class="row">
 <input type="search" id="search" name="q" aria-label="공고 검색" placeholder="기업, 직무, 기술 검색" value="${esc(filters.q)}">
 <button class="primary">검색</button></div>
 <details id="moreFilters" ${filtersOpen?'open':''}><summary>상세 필터 <span id="filterCount"></span></summary>
 <div class="row filters">${opt('role','직무',rolesList)}${opt('region','지역',regionsList)}${opt('career','경력',['신입','경력'])}
 ${opt('salary','연봉',['4,000만원 이상','4,500만원 이상','5,000만원 이상'])}${opt('status','모집 상태',['모집 중','마감'])}${opt('scope','검색 범위',['필수 기술','우대 기술'])}</div>
 <small><label><input type="checkbox" name="unknown" ${filters.unknown?"checked":""}> 미공개 포함</label> 연봉은 공개된 최저 금액을 기준으로 해요. 기술 검색 범위는 검색어에 적용돼요.</small></details>
 <div class="row filterbar">${btn('clear','초기화')}${select('sort','정렬',['기본순','마감 임박순','최신순','연봉순'],filters.sort,false)}</div></form>
 <div id="results"></div>`
}
function bindCatalog(){
 const form=$('#filters')
 const norm=x=>x.toLowerCase().replaceAll(' ','')
 function update(){
  filters=Object.fromEntries(new FormData(form))
  const {q,role,region,career,salary,status,scope,sort}=filters
  const rows=jobs.filter(j=>{
   const terms=scope==='필수 기술'?j.required:scope?j.preferred:[j.company,j.title,j.region,j.role,...j.required,...j.preferred]
   return norm(terms.join(' ')).includes(norm(q))&&(!role||j.role===role)&&j.region.startsWith(region)&&j.career.includes(career)&&
   (!salary||(filters.unknown&&j.min==null)||j.min>=parseInt(salary.replace(',','')))&&(!status||isOpen(j)===(status==='모집 중'))
  })
  if(sort==='최신순')rows.sort((a,b)=>a.postedDays-b.postedDays)
  if(sort==='연봉순')rows.sort((a,b)=>b.min-a.min)
  if(sort==='마감 임박순'){
   const order=j=>!isOpen(j)?Infinity:j.due??999
   rows.sort((a,b)=>order(a)-order(b))
  }
  const count=[role,region,career,salary,status,scope].filter(Boolean).length
  $('#filterCount').textContent=count||''
  $('#results').innerHTML=`<p class="hint" role="status">검색 결과 <b>${rows.length}건</b></p>`+listing(rows.map(result))
 }
 form.onsubmit=e=>{e.preventDefault();update()}
 form.oninput=update
 $('#moreFilters').ontoggle=e=>filtersOpen=e.target.open
 update()
}
function detailMatch(g,i,withEvidence=false){
 const {graphic,caption,value}=matchVisual(g,i)
 let note=i===2?value:caption
 if(i!==2&&g.items.length)note=g.status===0?'미확인':caption+' 충족'+(g.status===3?' · 경력 미충족':'')
 return `<span class="detailMatch">${graphic}<span>${labels[i]}${withEvidence?' 근거':''}<small>${note}</small></span></span>`
}
function proof(j,i,compact=false,p=state.live){
 const g=(p===state.live?result(j):compare(j,evidence(p))).groups[i]
 const heading=page==='detail'?`<h3>${detailMatch(g,i)}</h3>`:`<h3>${catalogMark(g.status,i===2)} ${labels[i]} · ${matchText(i,g)}</h3>`
 return heading+proofBody(j,i,g,p,compact)+(g.items.length?`<small>${g.items.length}개 중 ${g.count}개 확인</small>`:'')
}
function proofBody(j,i,g,p,compact=false){
 if(!g.items.length)return '<p>기업의 업무 방식에 대한 원문이 부족해요.</p>'
 const seen=new Set()
 return (i===2?`<p>기업 원문 · ${j.culture[0]}</p><p>AI 해석 · ${g.count?j.culture[2]:'비교할 개인 경험이 부족해요.'}</p>`:'')+
 g.items.map(({key,ref,status})=>{
  const label=i===2?(key==='measure'?'성능 측정':sample(key).task):i===1?j.quote[key]:key
  const source=ref?ref.map(id=>{
   if(id==='cert')return (p.cert?'직접 입력':'이력서')+' · SQLD'
   const x=active(p).find(x=>x.id===id)
   const answer=p.answers[id]
   const repeat=seen.has(id);seen.add(id)
   const task=p.tasks[id]
   const note=task?.task||task?.skills?'내 수정 · '+esc(task.task||x.task)+' · '+esc(task.skills?.join(', ')):''
   return esc(x.name)+' · '+esc(sourcesFor(p,x))+(note?'<br>'+note:'')+
    (answer&&!answer.skip?'<br>내 답변 · '+esc(answerText(answer)):'')+
    (compact||repeat?'':'<br>'+esc(x.text))
  }).join('<br>'):key.startsWith('경력')?'내 경력 · '+p.years+'년':'자료에서 확인되지 않아요.'
  return `<p>${catalogMark(status,i===2)} ${label}<small class="source">${source}</small></p>`
 }).join('')
}
function report(j){
 if(!j.issue)return '<p>확인된 공시 자료가 없어요.</p>'
 const [name,start,end,excerpt,meaning]=j.issue
 return `<article class="companyIssue">
 <div class="issueHead"><small>공시 ${j.published}</small><h4>${name}</h4></div>
 <div class="issueDates"><small>발생 ${start}</small>${end?'<small>종료 '+end+'</small>':''}</div>
 <blockquote>${excerpt}<small class="source">${j.company} 분기보고서 · 가상 원문</small></blockquote>
 <p><b>AI 요약</b><span>${j.issueSummary}</span></p>
 <p><b>AI 해석</b><span>${meaning}</span></p></article>`
}
function detail(j){
 const p=state.live,r=result(j)
 const salary=!j.min?'미확인':j.min>=p.min?'일치':j.max>=p.min?'확인 필요':'불일치'
 const jump=()=>['공고 정보','조건 비교','컬처핏','기업 정보'].map((t,i)=>btn('jump',t,i)).join('')
 const back=btn('back',coachReturn?'← 질문으로 돌아가기':'← 목록으로')
 const selected=state.result.some(x=>x.id===j.id)
 return `<div class="back">${back}</div><div class="workspace">
 <article class="sheet detail"><div class="row">${logo(j.firm)}<strong>${j.company} · ${due(j)}</strong>${saveButton(j)}</div>
 <h1>${j.title}</h1><p>${meta(j)}</p>
 ${selected?`<div class="callout"><b>${spark} AI 추천 이유</b><p>${r.reason}</p></div>`:''}
 <div class="tabs jump">${jump()}</div>
 <section class="section" id="part0"><h2>주요 업무</h2><p>${j.work}</p>
 <h3>기술과 경험</h3>${chips(unique([...j.required,...j.preferred]).filter(t=>!t.startsWith('경력')))}
 <p>필수조건 · ${j.required.join(', ')}</p><p>우대조건 · ${j.preferred.join(', ')}</p>
 <small>가상 채용 공고 · ${j.company} 채용 페이지 · ${j.postedDays?j.postedDays+'일 전 등록':'오늘 등록'}</small></section>
 <section class="section" id="part1"><h2>나와 공고 비교</h2>
 <p>희망 직무 · ${p.role} (${p.role===j.role?'일치':'불일치'})<br>희망 지역 · ${p.regions.join(', ')} (${p.regions.some(x=>j.region.startsWith(x))?'일치':'불일치'})<br>희망 연봉 · ${p.min.toLocaleString()}만원 이상 (${salary})</p>
 ${[0,1].map(i=>fold(detailMatch(r.groups[i],i,true),proofBody(j,i,r.groups[i],p),i===0)).join('')}</section>
 <section class="section" id="part2"><h2>AI 컬처핏 분석</h2><p>${j.talent||'공개된 인재상 정보가 없어요.'}</p>${proof(j,2)}
 ${j.caution&&j.culture?'<p class="hint">확인할 점 · '+j.caution+'</p>':''}</section>
 <section class="section" id="part3"><h2>기업 정보</h2><p>${j.about||j.company+' · 공개된 기업 소개가 없어요.'}</p><h3 class="issueHeading">최근 기업 이슈${j.issue?'<span>1건</span>':''}</h3>${report(j)}</section>
 <section class="section"><h2>자기소개서 문항</h2><p>${j.question||'공개된 문항이 없어요.'}</p></section>${back}</article>
 <aside class="rail matchRail"><h3>조건별 근거</h3>${r.groups.map((g,i)=>`<button type="button" data-do="signal" data-group="${i}" data-id="${j.id}">${detailMatch(g,i)}</button>`).join('')}
 <p class="hint">미확인은 경험이 없다는 뜻이 아니에요.</p>${btn('my','내 역량 확인 →')}</aside></div>`
}
