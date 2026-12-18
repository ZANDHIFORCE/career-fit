import {checkApi} from './api.mjs'
import { chromium } from 'playwright'
import { AxeBuilder } from '@axe-core/playwright'
import assert from 'node:assert/strict'
import {readdir,readFile} from 'node:fs/promises'
const base=process.env.CHECK_PAGES==='1'?'https://zandhiforce.github.io/career-fit/':'http://127.0.0.1:4338/career-fit/'
const paths=['','screens/','screens/home/','screens/proof/#pin-2','screens/conflict/','database/?table=project_skill','engineering/','engineering/arc-01/','journey/','journey/mobile/','screens/map/','project/','project/criteria/','requirements/','functions/','api/','demo/']
const b=await chromium.launch({channel:'chrome'})
const ctx=await b.newContext()
const errors=[],requests=new Set()
await ctx.route('**/*',async r=>{
 const u=r.request().url()
 if(!u.startsWith(base)||r.request().method()!=='GET'){errors.push(u);return r.abort()}
 requests.add(u);return r.continue()
})
const p=await ctx.newPage()
p.on('pageerror',e=>errors.push(e.message))
p.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,140))})
p.on('dialog',d=>d.accept())
p.setDefaultTimeout(process.env.CHECK_PAGES==='1'?15000:10000)
const loc=s=>p.locator(s).first(),click=s=>loc(s).click(),act=s=>click('[data-do="'+s+'"]')
const go=async v=>{assert.equal((await p.goto(base+v)).status(),200);await p.evaluate(()=>document.fonts.ready);if(v.startsWith('database'))await loc('#graph svg').waitFor()}
try{
 const refs=JSON.parse(await readFile('src/data/references.json','utf8'))
 const links=new Set()
 for(const v of paths){
 await go(v)
 for(const a of await p.locator('a[href]:not(.card)').evaluateAll(as=>as.map(a=>a.href)))if(a!=='https://github.com/ZANDHIFORCE/career-fit')links.add(a)
 if(process.env.AXE){
 const {violations}=await new AxeBuilder({page:p}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze()
 if(violations.length)errors.push('accessibility '+v)
 for(const m of violations)console.log('axe',v,m.id,m.nodes.length,m.nodes[0].target.join(' '),m.nodes[0].failureSummary.slice(-160))
 }
 for(const width of [320,375,390,768,1024,1280,1440,1920]){
 await p.setViewportSize({width,height:900})
 const diff=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth)
 if(diff>1)errors.push('overflow '+v+' '+width+' '+diff)
 }
 }
 const targets=Array.from(new Set([...links].map(a=>a.split('#')[0].split('?')[0])))
 for(let i=0;i<targets.length;i+=5)await Promise.all(targets.slice(i,i+5).map(async a=>{
  assert(a.startsWith(base));assert.equal((await ctx.request.get(a)).status(),200,a)
 }))
 console.log('layouts',paths.length*8,'links',links.size)
 await checkApi(p,base)
 for(const [path,total] of [['requirements/',121],['functions/',42]]){
  await go(path)
  await click('#expand')
  assert.equal(await p.locator('.specs details[open]').count(),total)
  for(const width of [320,768,1360]){
   await p.setViewportSize({width,height:900})
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),path+' overflow '+width)
  }
  assert.equal(await p.locator('.entry').count(),41)
  assert.equal(await p.locator('.entry a[href*="/requirements/#T"]').count(),150)
  await click('#expand')
  await click('[data-category=PRO]')
  assert.equal(await p.locator('details:visible').count(),5)
  await loc('#query').fill('없는검색어999');assert(await loc('#empty').isVisible())
  await click('#reset')
 }
 await loc('#query').fill('project_skill')
 assert(await loc('#PRO-02').isVisible())
 await click('#PRO-02 summary')
 await click('#PRO-02 a[href$="#T66"]')
 await loc('#T66[open]').waitFor()
 await click('#T66 a[href$="#PRO-02"]');await loc('#PRO-02[open]').waitFor()
 await click('#PRO-02 .cross');await loc('#PRO-02[open]').waitFor()
 assert(p.url().endsWith('requirements/#PRO-02'))
 await click('#PRO-02 summary')
 await click('[data-category=tests]')
 assert.equal(await p.locator('details:visible').count(),68)
 await loc('#query').fill('T65')
 assert.equal(await p.locator('details:visible').count(),1)
 await p.evaluate(()=>window.dispatchEvent(new Event('beforeprint')))
 assert.equal(await p.locator('details[open]').count(),1)
 await p.evaluate(()=>window.dispatchEvent(new Event('afterprint')))
 assert.equal(await p.locator('details[open]').count(),0)
 console.log('requirements, functions, topic filters, cross-links and print OK')
 const guide=JSON.parse(await readFile('src/data/guide.json','utf8'))
 await p.setViewportSize({width:375,height:812})
 await go('')
 await click('.toggle');await p.keyboard.press('Escape')
 assert(await loc('.toggle').evaluate(b=>document.activeElement===b))
 for(const [i,key] of ['chat','review','proof'].entries()){
  await click('[data-shot="'+i+'"]')
  assert.equal(await loc('[data-preview]:visible img').evaluate(img=>img.src),base+'screens/'+key+'.webp')
 }
 await click('.toggle');await click('#nav a[href$="/journey/"]');await loc('#step').waitFor()
 let visited=0
 for(const flow of guide.flows){
  await click('[data-flow="'+flow.id+'"]')
  for(const [i,key] of flow.keys.entries()){
   await loc('#shot').evaluate(img=>img.decode())
   assert.equal(await loc('#step').inputValue(),String(i))
   assert.equal(await loc('#detail').evaluate(a=>a.href),base+'screens/'+key+'/')
   assert.equal(await loc('#shot').evaluate(a=>a.src),base+'screens/'+key+'.webp')
   if(i<flow.actions.length)assert.equal(await loc('#advance').innerText(),flow.actions[i])
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
   visited++
   await click('#advance')
  }
 }
 assert.equal(visited,49)
 await p.goBack();await p.waitForFunction(()=>document.querySelector('#step').value==='7')
 await p.reload();await p.waitForFunction(()=>document.querySelector('#step').value==='7')
 await click('#previous');assert.equal(await loc('#step').inputValue(),'6')
 await p.selectOption('#step','2');await click('#phone')
 await loc('article[data-phone=M10]:visible').waitFor()
 for(const m of guide.mobile){
  await p.selectOption('#choose',m.id)
  await loc('[data-phone="'+m.id+'"]:visible').waitFor()
  assert((await loc('[data-context]:visible a').evaluate(a=>a.href)).endsWith('/screens/'+m.key+'/'))
  for(const width of [320,390]){
   await p.setViewportSize({width,height:812})
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),m.id)
  }
  if(m.id==='M07'){
   await click('#unfold')
   assert.equal(await p.locator('#matches span').count(),12)
   await loc('#skill').fill('py')
   assert.equal(await loc('#matches').innerText(),'Python')
   await loc('#skill').fill('')
  }
  await click('[data-phone]:visible [data-next]')
  await loc('[data-phone="'+guide.mobile.find(v=>v.key===m.to).id+'"]:visible').waitFor()
 }
 await go('screens/map/')
 assert.equal(await p.locator('.map section').count(),16)
 assert.equal(await p.locator('.map li').count(),99)
 await p.selectOption('#section','SCR-REV-01')
 assert(p.url().endsWith('#SCR-REV-01'))
 await go('project/criteria/')
 assert.equal(await p.locator('details:visible').count(),41)
 await p.selectOption('.tools select','REC');assert.equal(await p.locator('details:visible').count(),6)
 await loc('.bar input').fill('REC-02')
 assert.equal(await p.locator('details:visible').count(),1)
 await click('#REC-02 summary')
 await click('#REC-02 a[href="#T25"]')
 await loc('#T25[open]:visible').waitFor()
 await p.goBack();await loc('#REC-02[open]:visible').waitFor()
 await click('[data-mode=tests]');if(await loc('#clear').isVisible())await click('#clear')
 assert.equal(await p.locator('details:visible').count(),68)
 await loc('.bar input').fill('누락')
 assert(await loc('#T25').isVisible())
 await go('database/?table=project_task')
 assert.match(await loc('#detail .col').innerText(),/BIGINT UNSIGNED/)
 console.log('49 journey steps, 10 mobile designs, 99 states, features and scenarios OK')
 await go('screens/')
 const cards=p.locator('.gallery .card')
 const pages=await cards.evaluateAll(as=>as.map(a=>({url:a.href,id:a.id})))
 assert.equal(pages.length,78)
 assert.equal(new Set(pages.map(item=>item.url)).size,78)
 await loc('.filter input').fill('p16')
 assert.equal(await p.locator('.card:visible').count(),1)
 await click('.card:visible');await loc('.shot').waitFor()
 assert(p.url().endsWith('/screens/result/'))
 await click('[rel=next]');await loc('.shot').waitFor()
 assert(p.url().endsWith('/screens/metrics/'))
 await p.selectOption('.turn select',new URL(base+'screens/erase/').pathname)
 await p.waitForURL('**/screens/erase/');await click('.pager .textlink')
 await loc('#P73').waitFor()
 await click('[data-group="채용 공고"]')
 await loc('.filter input').fill('저장 목록')
 assert(await loc('#P12').isVisible())
 await click('#clear');assert.equal(await p.locator('.card:visible').count(),78)
 await p.evaluate(()=>Promise.all(Array.from(document.querySelectorAll('.preview img'),img=>{img.loading='eager';return img.decode()})))
 const pdf=await ctx.request.get(base+'screens/screens.pdf')
 assert(pdf.ok());assert((await pdf.body()).equals(await readFile('public/screens/screens.pdf')))
 let count=0
 for(const [i,item] of pages.entries()){
  const ref=refs.pages[new URL(item.url).pathname.split('/').at(-2)]
  assert.equal(item.id,ref.page)
  assert(item.url.startsWith(base+'screens/'))
  await go(item.url.slice(base.length))
  await loc('.shot img').evaluate(img=>img.decode())
  const pins=await p.locator('.pin').count()
  assert(pins>0);assert.equal(await p.locator('.note').count(),pins)
  assert.equal(await p.locator('.turn select').inputValue(),new URL(item.url).pathname)
  assert.equal(await p.locator('[rel=prev]').count(),Number(i>0))
  assert.equal(await p.locator('[rel=next]').count(),Number(i<pages.length-1))
  for(const width of [320,1280]){
   await p.setViewportSize({width,height:900})
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),item.id+' overflow '+width)
  }
  assert((await loc('.pager a[target]').getAttribute('href')).endsWith('#page='+ref.pdf))
  const states=await p.evaluate(()=>{
   const values=[]
   for(const pin of document.querySelectorAll('.pin')){
    history.replaceState(null,'','#pin-'+pin.dataset.pin)
    window.dispatchEvent(new HashChangeEvent('hashchange'))
    const note=document.querySelector('.note button[aria-expanded=true]')
    values.push([pin.dataset.id,pin.getAttribute('aria-pressed'),note?.textContent])
   }
   return values
  })
  assert.deepEqual(states.sort(),Object.entries(ref.pins).map(([name,n])=>[n.id,'true',n.number+name]).sort())
  count+=pins
 }
 assert.equal(count,349)
 console.log('78 screens, 349 pins, navigation, thumbnails and PDF OK')
 await p.setViewportSize({width:1280,height:850});await go('')
 await click('#proof');await click('dialog a');await loc('.note button[aria-expanded=true]').waitFor()
 assert.match(await loc('.note button[aria-expanded=true]').innerText(),/판정/)
 await click('.pin:nth-of-type(3)');assert(p.url().endsWith('pin-3'));await p.goBack()
 await loc('.pin:nth-of-type(2)[aria-pressed=true]').waitFor()
 await click('[data-z="1"]');assert.equal(await loc('output').innerText(),'150%')
 await click('.full');await p.keyboard.press('Escape');assert.equal(await p.locator('.enlarged').count(),0)
 for(const q of ['REC-02','판정 누락','SCR-HOME-01.proof','T25','28.2','condition_result']){
  await go('screens/?q='+encodeURIComponent(q))
  await loc('#clear').waitFor()
  assert(await loc('#P28').isVisible(),q)
 }
 await loc('.filter input').fill('P28.2')
 assert.equal(await p.locator('.card:visible').count(),1)
 await click('#P28');await loc('[data-pin="2"][aria-pressed=true]').waitFor()
 await p.evaluate(()=>{location.hash='pin-999'})
 await loc('#pin-error').waitFor()
 assert.equal(await p.locator('.note button[aria-expanded=true]').count(),0)
 await p.evaluate(()=>{location.hash='pin-28.2'})
 await loc('[data-pin="2"][aria-pressed=true]').waitFor()
 await click('.see summary');await click('.refs a[href$="#eligibility"]')
 await loc('#eligibility').waitFor()
 await click('#eligibility a[href="#t25"]')
 assert(p.url().endsWith('#t25'))
 await click('#t25 a');await click('#eligibility a[href*="condition_result"]')
 await loc('[data-table=condition_result].selected').waitFor()
 await click('#detail a');await loc('#P28').waitFor();assert(p.url().includes('q=condition_result'))
 for(const [key,target] of [['retry','running'],['my3','attempt']]){
  await go('screens/'+key+'/')
  assert.equal(await p.locator('[data-destination="'+target+'"]').count(),2)
 }
 await go('database/?area=05&table=project_skill&view=en')
 assert.equal(await loc('#table').inputValue(),'project_skill')
 assert.match(await loc('#detail small').innerText(),/project_skill/)
 await click('#detail button');await loc('[data-table=project_skill].selected').waitFor()
 await p.goBack();await loc('[data-area="05"][aria-pressed=true]').waitFor()
 assert.equal(await loc('#language').inputValue(),'en')
 await go('database/?area=invalid&view=bad&table=missing')
 assert.match(await loc('#route-status').innerText(),/테이블을 찾을 수 없습니다/)
 await go('database/');assert.equal(await p.locator('[data-table]').count(),37)
 await loc('#find').fill('project_skill');await p.keyboard.press('Enter')
 assert(p.url().includes('project_skill'));assert.equal(await p.locator('[data-fk].selected').count(),2)
 const ready=()=>loc('#graph[aria-busy=false] svg').waitFor()
 const areas=await p.locator('[data-area]').evaluateAll(as=>as.map(a=>a.dataset.area))
 assert.equal(new Set(areas).size,12)
 for(const l of ['en','physical','ko']){
  await p.selectOption('#language',l);await ready()
  for(const area of areas){
   await click('[data-area="'+area+'"]');await ready()
   assert.equal(await loc('#drawing-source').evaluate(a=>a.href),base+'erd/'+area+'.'+l+'.svg')
   assert.equal(await loc('#area-picker').inputValue(),area)
   if(area==='ALL')assert.equal(await p.locator('[data-fk]').count(),51)
   else assert(await p.locator('#detail button').count()>0)
  }
 }
 await p.setViewportSize({width:375,height:840})
 await p.selectOption('#area-picker','07');await ready();await p.selectOption('#language','physical');await ready()
 await p.reload();await ready();assert.equal(await loc('#area-picker').inputValue(),'07')
 await click('#detail button');await ready();assert.equal(await p.locator('[data-table].selected').count(),1)
 await p.goBack();await ready();assert.equal(await loc('#area-picker').inputValue(),'07')
 assert.equal(await loc('#language').inputValue(),'physical')
 console.log('pins, history, all 36 ERDs OK')
 await go('engineering/')
 const diagrams=await p.locator('.figure').evaluateAll(as=>as.map(a=>a.id))
 assert.equal(new Set(diagrams).size,19)
 assert.equal(await p.locator('#decisions details').count(),8)
 await p.evaluate(()=>Promise.all(Array.from(document.querySelectorAll('.figure img'),img=>{img.loading='eager';return img.decode()})))
 await click('[data-kind="사용자 흐름"]');assert.equal(await p.locator('.figure:visible').count(),4)
 await click('[data-kind=""]');await click('#arc-01');await loc('.diagram').waitFor()
 assert.equal(await p.locator('.modules h3').count(),9)
 await click('[rel=next]');await p.waitForURL('**/engineering/arc-02/')
 const schema=JSON.parse(await readFile('src/data/schema.json','utf8'))
 const screens=new Set(pages.map(item=>item.url))
 for(const [i,id] of diagrams.entries()){
  await go('engineering/'+id+'/')
  await loc('.diagram').evaluate(img=>img.decode())
  assert.equal(await loc('.diagram').evaluate(img=>img.src),base+'figures/'+id.toUpperCase()+'.svg')
  assert.equal(await loc('.pager a:last-child[href*="pdf"]').evaluate(a=>a.href),base+'figures/'+(i<9?'architecture.pdf#page='+(i+1):'flows.pdf#page='+(i-8)))
  assert(screens.has(await loc('.links a').evaluate(a=>a.href)))
  assert(schema.names[await loc('.links a:last-child').evaluate(a=>new URL(a.href).searchParams.get('table'))])
  assert.equal(await loc('.turn select').inputValue(),new URL(p.url()).pathname)
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),id+' overflow')
 }
 for(const file of ['figures/architecture.pdf','figures/flows.pdf']){
  const res=await ctx.request.get(base+file)
  assert(res.ok());assert((await res.body()).equals(await readFile('public/'+file)))
 }
 console.log('19 technical diagrams, references and both PDFs OK')
 await go('demo/#coach');await loc('dialog[open]').waitFor();await p.keyboard.press('Escape')
 await p.goto(base+'demo/');const state=()=>p.evaluate(()=>JSON.parse(sessionStorage.getItem('career-fit.preview.1')))
 assert.equal(await p.locator('input[type=file]').count(),0)
 await act('jobs')
 const fit='.catalogRows .signal[data-group="2"]'
 for(const [status,color] of ['none','rgb(136, 217, 182)','rgb(0, 134, 94)'].entries()){
  const mark=loc(fit+'[data-state="'+status+'"]')
  assert.equal(await mark.locator('circle').count(),1)
  assert.equal(await mark.locator('path').count(),0)
  assert.equal(await mark.locator('circle').evaluate(el=>getComputedStyle(el).fill),color)
 }
 await click(fit);assert.match(await loc('dialog').innerText(),/컬처핏/);await p.keyboard.press('Escape')
 await act('analysis');await click('[data-do=step][data-id="1"]')
 await act('removeProject');await click('dialog [autofocus]');assert.equal((await state())?.draft??null,null)
 await click('.tagPlus')
 for(const width of [320,375,768,1070]){
  await p.setViewportSize({width,height:901})
  assert(await loc('.suggestions').evaluate(el=>el.clientHeight<=75&&el.scrollHeight>el.clientHeight))
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 }
 await click('.suggestMore');assert(await loc('.suggestions').evaluate(el=>el.clientHeight>75))
 await loc('.tagSearch input').fill('Python');await click('[data-option]')
 await click('.tagPlus');await click('[data-option]')
 const tags=loc('.techTags')
 assert.equal(await tags.locator('[data-minus]:visible').count(),4)
 await click('.tagMore');assert.equal(await tags.locator('[data-minus]:visible').count(),6)
 await act('removeTask');await click('#confirmRemoval')
 assert.equal(await p.locator('.work').first().locator('.duty').count(),1)
 assert.equal(await p.locator('[aria-label="MySQL 숙련도"]').count(),0)
 assert.equal(await p.locator('[aria-label="Java 숙련도"]').count(),1)
 await act('removeTask');assert.match(await loc('dialog').innerText(),/마지막 업무/);await p.keyboard.press('Escape')
 await act('addDuty');await loc('#projectForm textarea').fill('테스트 업무');await click('#projectForm .primary')
 await act('removeProject');assert.match(await loc('dialog').innerText(),/업무 2건/);await click('#confirmRemoval')
 await p.reload()
 const review=await state()
 assert.deepEqual(review.draft.removed,['order','cache'])
 assert.equal(review.draft.manual.length,0);assert.equal(review.draft.tasks.order,undefined)
 assert.deepEqual(review.live.removed,[]);assert.equal(review.sources.length,3)
 assert.match(await loc('.reviewActions').innerText(),/추가 질문 1개/)
 await act('discard');await act('home');await p.setViewportSize({width:1280,height:850})
 console.log('catalog marks, tag picker and draft deletions OK')
 await act('save');assert.equal((await state()).saved.length,1);await p.reload();await act('saved');await act('home')
 await act('signal');await loc('dialog a[href*="proof"]').waitFor();await p.keyboard.press('Escape')
 await act('ask');await click('.exampleAnswer');await click('#question [type=submit]');await click('.finish')
 assert.match(await loc('dialog').innerText(),/Redis 캐시 구현 경험/);await act('changed')
 assert((await state()).live.answers.cache.build)
 await act('reset');await act('sample');assert.equal((await state()).saved.length,0)
 await act('analysis');await loc('.intake').waitFor();assert.equal(await p.locator('input[type=file]').count(),0)
 await act('run');await loc('[data-do=step][data-id="2"]:not(:disabled)').waitFor()
 await click('[data-do=step][data-id="2"]');await click('.exampleAnswer');await click('#question [type=submit]');await click('.finish')
 assert((await state()).draft.answers.cache.build)
 if(await p.locator('[data-do=skipAll]').count())await act('skipAll')
 if(await p.locator('[data-do=summary]').count())await act('summary')
 await act('apply');await p.waitForFunction(()=>JSON.parse(sessionStorage.getItem('career-fit.preview.1')).draft===null)
 console.log('review applied')
 await act('my');await click('[name=includeUnknown]');await act('saveProfile');await p.waitForFunction(()=>JSON.parse(sessionStorage.getItem('career-fit.preview.1')).live.includeUnknown)
 await p.keyboard.press('Escape');await click('[data-do=tab][data-id="4"]');await act('connect');await act('consent')
 assert.equal((await state()).account.consent,true)
 await act('reset');await act('empty');await act('trySample');await p.waitForFunction(()=>JSON.parse(sessionStorage.getItem('career-fit.preview.1')).draft!==null)
 console.log('demo OK')
 const restore=async raw=>{
  await p.evaluate(raw=>sessionStorage.setItem('career-fit.preview.1',raw),raw)
  await go('demo/')
  return p.evaluate(()=>({saved:state.saved,version:state.version,ready:validSession(state)}))
 }
 const old=await p.evaluate(()=>({...initial(),version:1,saved:[0],previous:undefined,diff:undefined}))
 assert.deepEqual(await restore(JSON.stringify(old)),{saved:[0],version:2,ready:true})
 const good=await state()
 assert.equal(good.version,2)
 assert.deepEqual((await restore(JSON.stringify(good))).saved,[0])
 const invalid=[{...good,version:99},{...good,saved:[9999]},{...good,previous:[-5]},
  {...good,live:{...good.live,tasks:{gone:{}}}},{...good,draft:{...good.live,docs:[{id:'gone'}]}},
  {...good,result:[{id:0}]},{...good,account:null},{...good,receipt:{changes:[{}]}},
  {...good,live:{...good.live,answers:{cache:{messages:23}}}}]
 for(const raw of ['{',...invalid.map(x=>JSON.stringify(x))])
  assert.deepEqual(await restore(raw),{saved:[],version:2,ready:true})
 assert.equal(await p.evaluate(()=>localStorage.length),0)
 console.log('session v1 → v2, valid reload, invalid session fallback OK')
 for(const dir of ['dist','public','src']){
 for(const f of await readdir(dir,{recursive:true})){
 if(/\.map$/.test(f))errors.push('source map '+f)
 if(!/\.(?:js|css|html|svg|astro|json|ts)$/i.test(f))continue
 const body=await readFile(dir+'/'+f,'utf8')
 if(/localhost|127\.0\.0\.1|file:\/|\/api\/ai|sourceMappingURL|[A-Z]:\\Users\\|liveSession|requestInterview|localStorage/.test(body))errors.push('review '+dir+'/'+f)
 }
 }
 assert.deepEqual(errors,[])
 console.log('No browser or network errors',requests.size)
}finally{console.log('errors',errors.slice(0,12));await b.close()}
