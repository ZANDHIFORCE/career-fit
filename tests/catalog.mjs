import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
export const json=file=>JSON.parse(readFileSync('src/data/'+file+'.json','utf8'))
const keys=o=>Object.keys(o).sort()
const fields=(o,names)=>assert.deepEqual(keys(o),names.split(' ').sort())
const unique=(values,n)=>assert.equal(new Set(values).size,n)
export function checkCatalog(){
 const db=json('schema'),refs=json('references'),screens=json('screens'),diagrams=json('diagrams')
 fields(refs,'pages features')
 fields(db,'names columns links areas')
 assert.equal(keys(db.names).length,37)
 assert.equal(db.columns.length,356)
 assert.equal(db.links.length,51)
 const ids=new Set(screens.map(s=>s.page))
 const features=Object.values(refs.features)
 assert.equal(features.length,41)
 assert.equal(ids.size,78)
 assert.equal(screens.length,78)
 assert.deepEqual(keys(refs.pages),screens.map(s=>s.key).sort())
 unique(features.flatMap(f=>f.diagrams),19)
 unique(features.flatMap(f=>f.tests),68)
 assert.deepEqual([...new Set(features.flatMap(f=>f.tables))].sort(),keys(db.names))
 const pages=Object.values(refs.pages)
 unique(pages.map(p=>p.pdf),78)
 unique(pages.map(p=>p.screen),16)
 unique(pages.flatMap(p=>p.states),99)
 const pinIds=new Set()
 for(const [id,f] of Object.entries(refs.features)){
  fields(f,'diagrams tests tables pages')
  assert(/^(?:[A-Z]{3}-\d\d|CF-[A-Z]\d)$/.test(id))
  assert(f.pages.length&&f.pages.every(page=>ids.has(page)))
  assert(f.diagrams.every(v=>/^(?:ARC-0[1-9]|UX-0[1-4]|SEQ-0[1-3]|STATE-0[12]|DATA-01)$/.test(v)))
  assert(f.tests.every(v=>/^T\d\d$/.test(v)&&+v.slice(1)>0&&+v.slice(1)<=68))
 }
 for(const s of screens){
  fields(s,'key page group name state goal width height notes')
  const p=refs.pages[s.key]
  fields(p,'page pdf screen pins states')
  assert(p.page===s.page&&/^P\d\d$/.test(p.page)&&Number.isInteger(p.pdf)&&p.pdf>=1&&p.pdf<=78)
  assert(/^[a-zA-Z0-9]+$/.test(s.key))
  assert(/^SCR-[A-Z]+-\d\d$/.test(p.screen))
  assert(p.states.every(id=>/^SCR-[A-Z]+-\d\d\.[A-Za-z0-9]+$/.test(id)))
  assert.deepEqual(keys(p.pins),s.notes.map(n=>n.title).sort())
  for(const n of s.notes){
   fields(n,'title body target x y')
   assert(n.target===null||Object.hasOwn(refs.pages,n.target))
   assert([n.x,n.y].every(v=>Number.isFinite(v)&&v>=0&&v<=100))
   const pin=p.pins[n.title]
   fields(pin,'id number features')
   assert(Number.isInteger(pin.number)&&pin.number>0&&pin.id===p.page.slice(1)+'.'+pin.number)
   assert(pin.features.every(id=>Object.hasOwn(refs.features,id)))
   assert(!pinIds.has(pin.id))
   pinIds.add(pin.id)
  }
 }
 assert.equal(pinIds.size,349)
 assert.deepEqual([...diagrams.order].sort(),keys(db.areas))
 assert(diagrams.featured.every(k=>Object.hasOwn(db.names,k)))
 for(const [id,area] of Object.entries(db.areas)){
  assert(/^(?:ALL|IDX|0\d)$/.test(id))
  fields(area,'title tables')
  assert(area.tables.every(k=>Object.hasOwn(db.names,k)))
 }
 const guide=json('guide'),groups=json('state-labels')
 fields(guide,'flows mobile states columns')
 assert.equal(guide.flows.length,5)
 unique(guide.flows.map(f=>f.id),5)
 assert.equal(guide.flows.flatMap(f=>f.keys).length,49)
 for(const f of guide.flows){
  fields(f,'id title keys actions')
  assert(/^[a-z]+$/.test(f.id)&&f.actions.length===f.keys.length-1)
  assert(f.keys.every(k=>Object.hasOwn(refs.pages,k)))
 }
 assert.equal(guide.mobile.length,10)
 unique(guide.mobile.map(m=>m.key),10)
 for(const [i,m] of guide.mobile.entries()){
  fields(m,'id key title action to note')
  assert(m.id==='M'+String(i+1).padStart(2,'0'))
  assert(guide.mobile.some(v=>v.key===m.to)&&guide.flows.some(f=>f.keys.includes(m.key)))
 }
 assert.equal(keys(groups).length,16)
 assert.deepEqual(Object.values(groups).flatMap(g=>keys(g.labels)).sort(),keys(guide.states))
 assert.equal(Object.values(guide.states).filter(s=>s.common).length,25)
 for(const [id,state] of Object.entries(guide.states)){
  fields(state,'common keys')
  assert(state.keys.length&&state.keys.every(k=>refs.pages[k].states.includes(id)))
  assert.equal(!!groups[id.split('.')[0]].notes[id],state.common)
 }
 assert.deepEqual(keys(guide.columns),db.columns.map(([t,k])=>t+'.'+k).sort())
 for(const [type,nullable] of Object.values(guide.columns)){
  assert(/^[A-Z]+(?:\(\d+(?:,\d+)?\))?(?: UNSIGNED)?$/.test(type)&&typeof nullable==='boolean')
 }
 assert.deepEqual(keys(json('features')),keys(refs.features))
 assert.deepEqual(keys(json('scenarios')),[...new Set(features.flatMap(f=>f.tests))].sort())
 assert.equal(diagrams.order.length*keys(diagrams.views).length,36)
 const rules=json('rules')
 assert.deepEqual(keys(rules),keys(refs.features))
 for(const [module,...group] of Object.values(rules)){
  assert(/^M[1-9]$/.test(module)&&group.length&&group.every(id=>/^(D0[1-8]|U[1-4])$/.test(id)))
 }
 unique(Object.values(rules).flatMap(([, ...rules])=>rules),12)
 const checks={'features':41,'scenarios':68,'state-labels':16}
 for(const [file,count] of Object.entries(checks))assert.equal(keys(json(file)).length,count)
 return {screens,db,diagrams}
}
