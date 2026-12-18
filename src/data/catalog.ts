import refs from './references.json'
import screens from './screens.json'
import schema from './schema.json'

// Only scenarios with published articles get direct links.
const sections:Record<string,string>={'ARC-05':'eligibility','SEQ-03':'sequence',T24:'t24',T25:'t25'}
const articles:Record<string,string>={'SCR-REV-01.conflict':'conflict','SCR-HOME-01.proof':'eligibility'}
const base=import.meta.env.BASE_URL
export function catalog(s:typeof screens[number]){
 const page=refs.pages[s.key as keyof typeof refs.pages]
 const notes=s.notes.map(note=>({
   ...note,...(page.pins as Record<string,{number:number,id:string,features:string[]}>)[note.title],
   destination:screens.find(a=>a.key===note.target)
 }))
 const direct=new Set(notes.flatMap(n=>n.features))
 const features=Object.entries(refs.features).filter(([id,f])=>direct.has(id)||f.pages.includes(page.page))
 const tables=new Set(features.flatMap(([,f])=>f.tables))
 const ids=new Set(features.flatMap(([,f])=>[...f.diagrams,...f.tests]))
 const articlesForPage=page.states.filter(id=>articles[id]).map(id=>({title:'관련 기술 설계',href:base+'engineering/#'+articles[id]}))
 const links=[
   ...[...ids].filter(id=>!id.startsWith('T')).map(id=>({title:id+' 도면',href:base+'engineering/'+id.toLowerCase()+'/'})),
   ...[...ids].filter(id=>sections[id]).map(id=>({title:id,href:base+'engineering/#'+sections[id]})),
   ...[...tables].map(id=>({title:id,href:base+'database/?table='+id})),
 ]
 const search=[s.goal,page.screen,...page.states,...features.map(([id])=>id),...ids,...tables,
   ...[...tables].map(k=>schema.names[k as keyof typeof schema.names]),
   ...notes.flatMap(n=>[n.id,n.title,n.body])].join(' ')
 return {page,notes,features,links,search,articlesForPage}
}
