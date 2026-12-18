import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {AxeBuilder} from '@axe-core/playwright'

export async function checkSpecifications(p,base){
 const loc=s=>p.locator(s),click=s=>loc(s).click()
 const get=async name=>JSON.parse(await readFile('src/data/'+name+'.json','utf8'))
 const refs=await get('references')
 const featureIds=Object.keys(refs.features)
 const testIds=Object.keys(await get('scenarios'))
 const policyIds=Array.from({length:4},(_,i)=>'U'+(i+1))
 const decisions=Array.from({length:8},(_,i)=>'D0'+(i+1))
 const rules=await get('rules')
 const check=async(name,items)=>{
  assert.equal((await p.goto(base+name+'/')).status(),200)
  await p.evaluate(()=>document.fonts.ready)
  await click('#expand')
  const rows=await loc('.results details[open]').evaluateAll(els=>els.map(el=>({
   id:el.id,text:el.textContent,links:Array.from(el.querySelectorAll('a'),a=>a.href)
  })))
  assert.deepEqual(rows.map(r=>r.id),items)
  for(const row of rows){
   const f=refs.features[row.id]
   if(!f)continue
   for(const t of f.tests)assert(row.links.includes(base+'requirements/#'+t))
   for(const d of rules[row.id].slice(1))assert(row.links.includes(base+'requirements/#'+d))
   if(name==='functions'){
    for(const d of f.diagrams)assert(row.links.includes(base+'engineering/'+d.toLowerCase()+'/'))
    for(const t of f.tables)assert(row.links.includes(base+'database/?table='+t))
   }
   assert(row.links.includes(base+(name==='functions'?'requirements':'functions')+'/#'+row.id))
  }
  for(const width of [320,375,768,961,1070,1440]){
   await p.setViewportSize({width,height:900})
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),name+' '+width)
  }
  if(process.env.AXE){
   const a=await new AxeBuilder({page:p}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze()
   assert.deepEqual(a.violations.map(v=>[v.id,v.nodes[0].target]),[])
  }
  await click('#expand');assert.equal(await loc('details[open]').count(),0)
  console.log(name,rows.length,'entries, bodies, links and layouts OK')
 }
 assert.deepEqual([featureIds,policyIds,decisions,testIds].map(a=>a.length),[41,4,8,68])
 await check('requirements',[...featureIds,...policyIds,...decisions,...testIds])
 await click('[data-category=tests]')
 assert.equal(await loc('details:visible').count(),68)
 await loc('#query').fill('T65')
 assert.equal(await loc('details:visible').count(),1)
 await p.evaluate(()=>window.dispatchEvent(new Event('beforeprint')))
 assert.equal(await loc('details[open]').count(),1)
 await p.evaluate(()=>window.dispatchEvent(new Event('afterprint')))
 assert.equal(await loc('details[open]').count(),0)
 await loc('#query').fill('없는검색어999');assert(await loc('#empty').isVisible())
 await click('#reset');await click('[data-category=PRO]')
 assert.equal(await loc('details:visible').count(),5)
 await click('#PRO-02 summary');await click('#PRO-02 a[href$="#T66"]')
 await loc('#T66[open]').waitFor()
 await click('#T66 a[href$="#PRO-02"]');await loc('#PRO-02[open]').waitFor()
 await click('#PRO-02 .cross');await loc('#PRO-02[open]').waitFor()
 assert(p.url().endsWith('requirements/#PRO-02'))
 await check('functions',[...featureIds,'rules'])
 await loc('#query').fill('project_skill');assert(await loc('#PRO-02').isVisible())
 await p.goto(base+'requirements/#acceptance');await loc('[data-category=tests][aria-pressed=true]').waitFor()
 assert.equal(await loc('details:visible').count(),68)
 console.log('search, filters, print and cross-references OK')
}
