import {createHash} from 'node:crypto'
import {readFileSync,lstatSync,readdirSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
import sax from 'sax'
import {parse,walkSync,ELEMENT_NODE} from 'ultrahtml'
import {checkElement} from '../src/scripts/svg-policy.mjs'
import {checkCatalog} from './catalog.mjs'

const policy=JSON.parse(readFileSync('tests/publication.json','utf8'))
const allowed=new Set([...policy.files,...Object.keys(policy.assets)])
const hash=data=>createHash('sha256').update(data).digest('hex')
const git=(...args)=>execFileSync('git',args,{encoding:'utf8',maxBuffer:64*1024*1024})
const split=s=>s.split('\0').filter(Boolean)
const base='https://zandhiforce.github.io/career-fit/'
const binary=/\.(webp|pdf|woff2)$/
const digest=(path,buf)=>hash(binary.test(path)?buf:buf.toString().replaceAll('\r\n','\n'))
const secret=/(?:-----BEGIN [A-Z ]*PRIVATE KEY-----|gh[pousr]_[\w]{30,}|github_pat_[\w]{30,}|sk-[\w-]{28,}|AKIA[A-Z0-9]{16}|(?:password|api_key|access_token)\s*[:=]\s*['"][^'"]{8,}|[\w.+-]+@[\w-]+\.[a-z]{2,}|01[016789][- ]\d{3,4}[- ]\d{4})/i
function scan(path,body){
 if(secret.test(body)||/(?:[a-z]:[\\/]Users[\\/]|file:\/\/|https?:\/\/[^/ ]+:[^/ ]+@)/i.test(body))throw Error('Review sensitive text: '+path)
 if(/^(src\/|public\/|dist\/)/.test(path)&&!path.endsWith('.txt')&&
  /localhost|127\.0\.0\.1|sourceMappingURL|localStorage|\/api\/ai|<input[^>]*type=["']?file\b|https?:\/\/(?!www\.w3\.org\/|www\.inkscape\.org\/|zandhiforce\.github\.io\/career-fit\/|github\.com\/ZANDHIFORCE\/career-fit(?=["\s]))/i.test(body))throw Error('Review network or storage reference: '+path)
}
function checkFile(path,buf){
 assert(allowed.has(path),'File outside publication list: '+path)
 if(policy.assets[path])assert.equal(digest(path,buf),policy.assets[path],'Asset changed: '+path)
 if(!binary.test(path))scan(path,buf.toString())
}
function walk(dir){
 const paths=[]
 for(const file of readdirSync(dir,{withFileTypes:true})){
  const path=dir+'/'+file.name
  assert(!file.isSymbolicLink()&&(file.isFile()||file.isDirectory()),path)
  if(file.isDirectory())paths.push(...walk(path))
  else paths.push(path)
 }
 return paths
}
function checkSVG(path){
 const xml=readFileSync(path,'utf8')
 assert(!/<!|<\?/.test(xml),path)
 const parser=sax.parser(true,{strictEntities:true})
 const tables=[],edges=[],foreignKeys=new Set()
 let root=false
 parser.onopentag=({name,attributes:a})=>{
  if(!root){assert(name==='svg'&&a.xmlns==='http://www.w3.org/2000/svg',path);root=true}
  checkElement(name,Object.entries(a))
  if(a['data-table'])tables.push(a['data-table'])
  if(a['data-fk']){
   edges.push(a['data-p']+' '+a['data-c'])
   foreignKeys.add(a['data-fk'])
  }
 }
 parser.write(xml).close()
 assert(root,path)
 return {tables,edges,foreignKeys}
}
function source(){
 const list=split(git('ls-files','-z','--cached','--others','--exclude-standard'))
 for(const p of new Set([...list,...walk('src'),...walk('public'),...walk('tests'),...walk('.github')])){
  assert(lstatSync(p).isFile(),p)
  checkFile(p,readFileSync(p))
  if(p.endsWith('.svg'))checkSVG(p)
 }
 for(const p of allowed)assert(list.includes(p),'Missing: '+p)
 const {diagrams,db}=checkCatalog()
 const erds=[]
 for(const area of diagrams.order)for(const view of Object.keys(diagrams.views)){
  const path='public/erd/'+area+'.'+view+'.svg'
  erds.push(path)
  const {tables,edges,foreignKeys}=checkSVG(path)
  if(area==='ALL'){
   assert.deepEqual(tables.sort(),Object.keys(db.names).sort())
   assert.deepEqual(edges.sort(),db.links.map(([a,b])=>a+' '+b).sort())
   assert.equal(foreignKeys.size,db.links.length)
  }else assert(!tables.length&&!edges.length,path)
 }
 assert.deepEqual(erds.sort(),walk('public/erd').sort())
 console.log('Source and catalog OK',list.length,'files')
}
function dist(){
 const {screens}=checkCatalog()
 const expected=new Set([...allowed].filter(p=>p.startsWith('public/')).map(p=>p.slice(7)))
 for(const path of expected)if(/^figures\/[A-Z]+-\d\d\.svg$/.test(path))expected.add('engineering/'+path.slice(8,-4).toLowerCase()+'/index.html')
 for(const dir of ['','database/','engineering/','screens/','screens/map/','journey/','journey/mobile/','requirements/','functions/','api/','project/','project/criteria/',...screens.map(s=>'screens/'+s.key+'/')])expected.add(dir+'index.html')
 const targets=[],anchors=new Map()
 const files=new Set(walk('dist').map(p=>p.slice(5)))
 for(const path of files){
  const buf=readFileSync('dist/'+path)
  assert(buf.length>0,path)
  if(path.startsWith('_astro/')){
   assert(/^_astro\/[\w-][\w.-]*\.(js|css|woff2)$/.test(path),path)
   if(path.endsWith('.woff2')){
    const file=path.slice(7).replace(/\.[\w-]+\.woff2$/,'.woff2')
    assert(buf.equals(readFileSync('node_modules/@fontsource-variable/noto-sans-kr/files/'+file)),path)
   }
  }else{
   assert(expected.has(path),'Unexpected artifact: '+path)
   if(allowed.has('public/'+path))assert(buf.equals(readFileSync('public/'+path)),path)
  }
  if(binary.test(path))continue
  const body=buf.toString()
  scan('dist/'+path,body)
  if(path.endsWith('.svg'))checkSVG('dist/'+path)
  function cssUrls(css){
   for(const m of css.matchAll(/\burl\(\s*['"]?([^'")\s]+)['"]?\s*\)/gi))targets.push([path,m[1]])
  }
  if(path.endsWith('.css'))cssUrls(body)
  if(!path.endsWith('.html'))continue
  const ids=new Set()
  if(path==='demo/index.html')for(const id of ['coach','my','jobs','analysis'])ids.add(id) // Client routes tested in direct.mjs
  anchors.set(path,ids)
  walkSync(parse(body),node=>{
   if(node.type!==ELEMENT_NODE)return
   const a=node.attributes
   if(node.name==='style')cssUrls(node.children.map(c=>c.value).join(''))
   if(a.style)cssUrls(a.style)
   if(a.id)ids.add(a.id)
   if(a['data-phone'])ids.add(a['data-phone'])
   if(node.name==='a'&&a.href==='https://github.com/ZANDHIFORCE/career-fit'){
    assert.equal(path,'project/index.html')
    assert.equal(a.referrerpolicy,'no-referrer')
    return
   }
   for(const attr of ['src','href','poster','action'])if(a[attr])targets.push([path,a[attr].replaceAll('&amp;','&')])
   if(a['data-pin'])ids.add('pin-'+a['data-pin'])
   if(a['data-id']&&a['data-pin'])ids.add('pin-'+a['data-id'])
  })
 }
 for(const path of expected)assert(files.has(path),'Missing artifact: '+path)
 for(const [path,target] of targets){
  const u=new URL(target,new URL(path.replace(/index\.html$/,''),base))
  assert(u.href.startsWith(base),path+' → '+target)
  const to=decodeURIComponent(u.pathname.slice(new URL(base).pathname.length))+(u.pathname.endsWith('/')?'index.html':'')
  assert(files.has(to),path+' → '+target)
  if(u.hash&&anchors.has(to))assert(anchors.get(to).has(decodeURIComponent(u.hash.slice(1))),path+' → '+target)
 }
 console.log('Artifact OK',files.size,'files,',targets.length,'links and assets')
}
function history(){
 const baseline=process.env.PUBLIC_BASE||'origin/master'
 assert(/^[\w./-]+$/.test(baseline)&&!baseline.startsWith('-'))
 git('merge-base','--is-ancestor',baseline,'HEAD')
 const commits=git('rev-list',baseline+'..HEAD').trim().split('\n').filter(Boolean)
 const seen=new Set()
 for(const rev of [...commits,null]){
  if(rev)scan('commit message',git('show','-s','--format=%B',rev))
  const entries=split(rev?git('ls-tree','-rz',rev):git('ls-files','-sz'))
  for(const line of entries){
   const [meta,path]=line.split('\t')
   const [mode,type,sha]=meta.split(' ')
   assert(['100644','100755'].includes(mode)&&allowed.has(path),'Unapproved Git entry: '+path)
   const blob=rev?sha:type
   if(seen.has(blob+path))continue
   seen.add(blob+path)
   const work=readFileSync(path)
   const raw=hashGit(work)
   if(blob===raw)continue // checked by source()
   checkFile(path,execFileSync('git',['cat-file','blob',blob],{maxBuffer:64*1024*1024}))
  }
 }
 console.log('Index and outgoing history OK',commits.length,'commits')
}
function hashGit(buf){
 return createHash('sha1').update('blob '+buf.length+'\0').update(buf).digest('hex')
}
switch(process.argv[2]){
 case 'source':source();break
 case 'dist':dist();break
 case 'index':source();history();break
 case 'push':
  source();history();dist()
  assert(!git('status','--porcelain').trim(),'Commit reviewed files and rebuild before pushing')
  break
 default:throw Error('Expected source, dist, index or push')
}
