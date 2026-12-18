const elements=new Set('svg g circle path rect text title desc defs marker'.split(' '))
const attributes=new Set(('xmlns xmlns:inkscape inkscape:groupmode inkscape:label id role aria-label aria-labelledby tabindex '+
 'viewBox width height x y rx cx cy r d transform fill stroke stroke-width stroke-dasharray stroke-linecap stroke-linejoin '+
 'paint-order font-family font-size font-weight letter-spacing text-anchor textLength lengthAdjust style '+
 'data-c data-p data-table data-fk marker-end markerWidth markerHeight orient refX refY').split(' '))

export function checkElement(name,entries){
 if(!elements.has(name))throw Error('Unsupported SVG element: '+name)
 for(const [key,value] of entries){
  if(!attributes.has(key))throw Error('Unsupported SVG attribute: '+key)
  if(key==='xmlns'&&value!=='http://www.w3.org/2000/svg')throw Error('SVG namespace')
  if(key==='style'&&value!=='font-variant-ligatures:none')throw Error('SVG style')
  if(key==='marker-end'){
   if(!/^url\(#[\w-]+\)$/.test(value))throw Error('SVG marker')
  }else if(['fill','stroke'].includes(key)){
   if(!/^(?:#[0-9a-f]{3,8}|none|white|black|currentColor)$/i.test(value))throw Error('SVG color')
  }else if(/url\s*\(|javascript:|data:|\\|\/\*/i.test(value))throw Error('Unsafe SVG value')
 }
}

export function parseDiagram(text){
 if(/<!|<\?/.test(text))throw Error('Unexpected SVG declaration')
 const doc=new DOMParser().parseFromString(text,'image/svg+xml')
 if(doc.documentElement.tagName!=='svg')throw Error('Invalid diagram')
 for(const element of doc.querySelectorAll('*')){
  if(element.namespaceURI!=='http://www.w3.org/2000/svg')throw Error('SVG namespace')
  checkElement(element.tagName,[...element.attributes].map(a=>[a.name,a.value]))
 }
 return document.importNode(doc.documentElement,true)
}
