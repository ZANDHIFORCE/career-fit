function mountIntake(root, list, onChange) {
 const choices=[...initial().sources,{id:'paper',type:'논문',name:'거래 내역 검증 연구 예시'}]
 const all=choices.every(x=>list.some(y=>y.id===x.id))
 root.innerHTML=choices.map(x=>{
  const has=list.some(y=>y.id===x.id)
  return `<div class="line"><span>${x.name}</span><button type="button" data-sample="${x.id}">${has?'제거':'추가'}</button></div>`
 }).join('')+`<button type="button" class="intake-sample" ${all?'disabled':''}>예시 자료 한 번에 등록</button>`
 root.onclick=e=>{
  if(e.target.matches('.intake-sample'))return onChange(choices,{text:'가상 자료를 등록했어요.'})
  const item=choices.find(x=>x.id===e.target.dataset.sample)
  if(item)onChange(list.some(x=>x.id===item.id)?list.filter(x=>x.id!==item.id):[...list,item])
 }
}

