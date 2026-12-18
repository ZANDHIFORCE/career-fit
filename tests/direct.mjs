import assert from 'node:assert/strict'
import {readdirSync} from 'node:fs'
import {chromium} from 'playwright'
import {AxeBuilder} from '@axe-core/playwright'

// Serve only exact, case-sensitive files from dist. No index fallback outside directories.
const files=new Set(readdirSync('dist',{recursive:true}).map(f=>f.replaceAll('\\','/')))
const base='http://127.0.0.1:4338/career-fit/'
const routes=[
 ['', '#proof'],['screens/?q=REC-02','#P28'],['screens/home/','.shot'],
 ['screens/proof/#pin-2','.pin[data-pin="2"][aria-pressed=true]'],
 ['screens/conflict/','.shot'],['database/?table=project_skill','[data-table=project_skill].selected'],
 ['engineering/','#decisions'],['engineering/arc-01/','.modules'],['demo/','.demoBar'],
 ['journey/?flow=analysis&step=8','#detail[href$="/chat/"]'],
 ['journey/mobile/#M07','[data-phone=M07]'],['screens/map/#SCR-REV-01','[id="SCR-REV-01"]'],
 ['project/#sample','#sample'],['project/criteria/#T25','#T25[open]'],
 ['screens/proof/#pin-999','#pin-error'],['database/?area=wrong','#route-status'],
 ['requirements/#acceptance','[data-category=tests][aria-pressed=true]'],
 ['api/#A27','#A27[open]'],
 ['functions/#PRO-02','#PRO-02[open]'],
 ['demo/#my','#basics'],['demo/#jobs','.catalogRows'],['demo/#analysis','.intake'],['demo/#coach','dialog[open]'],
 ['journey/?flow=bad&step=0','#warning'],['journey/mobile/#M99','#missing']
]
const browser=await chromium.launch({channel:'chrome'})
const errors=[]
try{
 const ctx=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'block'})
 await ctx.route('**/*',async route=>{
  const request=route.request()
  const url=new URL(request.url())
  const key=url.pathname.slice('/career-fit/'.length)+(url.pathname.endsWith('/')?'index.html':'')
  if(!request.url().startsWith(base)||request.method()!=='GET'||!files.has(key)){
   errors.push(url.pathname)
   return route.fulfill({status:404,body:'No static file'})
  }
  return route.fulfill({path:'dist/'+key})
 })
 for(const [path,selector] of routes){
  const p=await ctx.newPage()
  p.setDefaultTimeout(15000)
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,80))})
  assert.equal((await p.goto(base+path)).status(),200,path)
  await p.locator(selector).first().waitFor()
  await p.evaluate(()=>document.fonts.ready)
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),path)
  if(path==='journey/mobile/#M07'||path==='project/criteria/#T25'){
   const {violations}=await new AxeBuilder({page:p}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze()
   for(const v of violations)errors.push([path,v.id,v.nodes[0].target])
  }
  if(path==='screens/map/#SCR-REV-01')assert.equal(await p.locator('.pages p').count(),25)
  if(path==='demo/')assert.match(await p.locator('.demoBar').innerText(),/가상 체험/)
  if(path.includes('pin-999'))assert.equal(await p.locator('.pin[aria-pressed=true]').count(),0)
  if(path.includes('flow=analysis')){
   await p.locator('#advance').focus()
   await p.keyboard.press('Enter')
   await p.waitForURL('**/journey/?flow=analysis&step=9')
   await p.reload()
   assert.equal(await p.locator('#step').inputValue(),'8')
  }
  await p.close()
 }
 assert.deepEqual(errors,[])
 console.log('Fresh Chrome tabs with exact local static paths OK:',routes.length)
}finally{await browser.close()}
