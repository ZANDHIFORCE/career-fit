import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'

export async function checkApi(p,base){
 const groups=JSON.parse(await readFile('src/data/operations.json','utf8'))
 const items=groups.flatMap(g=>g.items)
 const loc=s=>p.locator(s),click=s=>loc(s).click()
 await p.goto(base)
 await click('#design a[href$="/api/"]')
 await p.waitForURL(base+'api/')
 await click('#expand')
 const rows=await loc('.specs details[open]').evaluateAll(els=>els.map(e=>[e.id,Array.from(e.querySelectorAll('a'),a=>a.href)]))
 assert.equal(new Set(rows.map(r=>r[0])).size,45)
 assert.deepEqual(rows,items.map(a=>[a.id,a.features.map(k=>base+'functions/#'+k)]))
 for(const width of [320,375,768,961,1070,1440]){
  await p.setViewportSize({width,height:850})
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'api overflow '+width)
 }
 await click('#expand')
 await click('[data-category=reviews]')
 assert.equal(await loc('details:visible').count(),groups.find(g=>g.id==='reviews').items.length)
 await click('#reset')
 await loc('#query').fill('PRO-02')
 const row=items.find(a=>a.features.includes('PRO-02'))
 assert.equal(await loc('details:visible').count(),items.filter(a=>a.features.includes('PRO-02')).length)
 await click('#'+row.id+' summary')
 await click('#'+row.id+' a[href$="#PRO-02"]')
 await loc('#PRO-02[open]').waitFor()
 await click('#PRO-02 a[href$="/api/#'+row.id+'"]')
 await loc('#'+row.id+'[open]').waitFor()
 console.log('45 public actions, search, links and layouts OK')
}
