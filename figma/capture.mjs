import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import fs from 'node:fs'
const browser=await chromium.launch({channel:'chrome',headless:true})
for(const width of [1920,390]){
 const p=await browser.newPage({viewport:{width,height:1080}})
 await p.goto(pathToFileURL('../航海技术专业群-V4.html').href)
 await p.waitForTimeout(1200)
 await p.addStyleTag({content:'header{position:absolute}.float{display:none!important}*{transition:none!important;animation:none!important}'})
 const data=await p.evaluate(()=>{
 const rect=r=>({x:r.x,y:r.y,width:r.width,height:r.height})
 const names=['首屏 · 领航助手','专业群概况 · 船舶剖面','专业建设','课程建设','岗位学习路径','虚拟仿真实训','图谱与学习地图','页脚']
 const color=s=>s.match(/[\d.]+/g)?.map(Number)
 let parts=Array.from(document.querySelectorAll('section,footer')).map((root,index)=>{
 const nodes=[],area=rect(root.getBoundingClientRect())
 nodes.push({...area,name:['远洋主题背景','网格背景','浅蓝背景','白色背景','航线背景','实训背景','图谱背景','页脚背景'][index],kind:'image',layer:'bg'})
 function draw(e){
 const s=getComputedStyle(e),r=e.getBoundingClientRect()
 if(!r.width||!r.height||s.display==='none'||e.matches('.seal,.bearing,.sea,select'))return
 const name=e.classList[0]||e.tagName,base={...rect(r),name}
 function piece(title,layer='clean',extra={}){
  nodes.push({...base,kind:'image',name:title,layer,...extra})
 }
 if(e.matches('.school')){piece('校徽与校名');return}
 if(e.matches('iframe')){piece(e.title+' · 内嵌产品预览');return}
 if(e.matches('svg,img,.badge,.pin i,.pulse')){
 if(e.matches('.route>svg,.chart>svg'))return
 if(e.matches('.hello img'))piece('小航',null,{src:'bot.png'})
 else if(e.matches('.diagram img'))piece('船舶剖面',null,{src:'cut.jpg'})
 else if(e.matches('.portrait img'))return
 else piece(e.alt||e.getAttribute('class')||name,'clean',{radius:Math.min(parseFloat(s.borderTopLeftRadius),r.height/2)})
 return
 }
 if(e.matches('.stats,.explore,.ask,.hints button,.scene,.portrait,.toggle,.legend,.pin span,.route i,.profile,.course,.routeNote,.foundation,.chart,.trainingHero')){
 let corner=Math.min(parseFloat(s.borderTopLeftRadius),r.height/2)
 if(e.matches('.portrait')){piece('照片与文字衬底','card',{radius:0})}
 else if(e.matches('.trainingHero'))piece('基地背景','card',{radius:corner});else if(e.matches('.toggle'))piece('能力图谱','clean',{radius:corner});else if(e.matches('.profile,.course'))nodes.push({...base,kind:'rect',bg:[255,255,255],radius:corner,shadow:true})
 else piece(name,'card',{radius:corner,shadow:e.matches('.ask,.legend')})
 }else if(e!==root){
 const bg=color(s.backgroundColor),gradient=s.backgroundImage.match(/rgba?\([^)]+\)/g)?.map(color)
 if(bg[3]!==0||gradient||parseFloat(s.borderTopWidth)){
 nodes.push({...base,kind:'rect',bg,gradient,border:parseFloat(s.borderTopWidth),stroke:color(s.borderTopColor),radius:Math.min(parseFloat(s.borderTopLeftRadius),r.height/2)})
 }
 }
 if(e.matches('.pin span')){
 let bottom=e.parentElement.matches('.pin1,.pin2')
 nodes.push({kind:'rect',name:'定位引线',bg:[58,162,255],x:r.x+r.width/2,y:bottom?e.parentElement.getBoundingClientRect().top+10:r.bottom,width:2,height:innerWidth<761?32:bottom?68:60})
 }
 if(e.matches('.on'))nodes.push({kind:'rect',name:'选中标记',x:r.x+r.width/2-(e.matches('.labs button')?r.width/2:16),y:r.bottom-3,width:e.matches('.labs button')?r.width:32,height:3,bg:color(s.color)})
 if(e.matches('.en,.rows span,.foundation span'))nodes.push({kind:'rect',name:'装饰',x:r.x,y:r.y+r.height/2-2,width:e.matches('.en')?(innerWidth<761?17:32):5,height:e.matches('.en')?3:5,bg:e.matches('.en')?color(s.color):[88,165,255],radius:2})
 if(e.matches('.stats button:not(:first-child)'))nodes.push({kind:'rect',name:'数据分隔',x:r.x,y:r.y+.27*r.height,width:1,height:r.height*.46,bg:[255,255,255,.3]})
 function add(t,a,c=s.color,multi=false){
 if(!t.trim()||!a.width)return
 let size=Math.round(parseFloat(s.fontSize)),lh=Math.round(parseFloat(s.lineHeight)/size*10)*10||150
 if(lh<120)lh=120
 const height=size*lh/100
 nodes.push({...rect(a),y:multi?a.y:a.y+(a.height-height)/2,height:multi?a.height:height,name:t.trim(),kind:'text',size,weight:+s.fontWeight,spacing:parseFloat(s.letterSpacing)||0,bg:color(c),family:s.fontFamily,lh,multi})
 }
 if(e.matches('input'))add(e.placeholder,rect(r),getComputedStyle(e,'::placeholder').color)
 for(let t of e.childNodes){
 if(t.nodeType===1){draw(t);continue}
 if(t.nodeType!==3||!t.textContent.trim())continue
 let lines=[],range=document.createRange()
 for(let k=0;k<t.length;k++){
 range.setStart(t,k);range.setEnd(t,k+1)
 let b=range.getBoundingClientRect()
 if(!b.width)continue
 let l=lines.at(-1)
 if(!l||Math.abs(l.y-b.y)>1){l={...rect(b),text:''};lines.push(l)}
 l.text+=t.data[k];l.width=b.right-l.x
 }
 if(lines.length>1&&e.matches('p'))add(t.textContent,r,s.color,true)
 else lines.forEach(l=>add(l.text,l))
 }
 }
 if(!index)draw(document.querySelector('header'))
 draw(root)
 return {...area,name:names[index],nodes}
 })
 return {width:innerWidth,height:document.body.scrollHeight,parts}
 })
 fs.writeFileSync(width+'.json',JSON.stringify(data))
 await p.addStyleTag({content:'*{ -webkit-text-fill-color:transparent!important;-webkit-text-stroke:0!important;text-shadow:none!important}input::placeholder{opacity:0}'})
 const save=layer=>p.screenshot({path:width+'-'+layer+'.png',fullPage:true})
 await save('clean')
 await p.addStyleTag({content:'.stats button,.ask button,.hints button svg,.explore>*,.legend>*,.scene>*,.toggle,.route i svg,.routeNote>*,.foundation>*,.pin span:after,.chart button,.trainingHero>div,.trainingHero dl{visibility:hidden!important}'})
 await save('card')
 await p.addStyleTag({content:'header,.intro,.stats,.explore,.sectionTitle,.cutaway,.foundation,.profile,.course,.program,.courseToolbar,.courseCategories,.courseGrid,.pager,.careerGrid,.route button,.routeNote,#s5 .wrap,#s6 .wrap,footer .wrap{visibility:hidden!important}'})
 await save('bg')
 console.log(width,data.parts.map(p=>p.nodes.length))
 await p.close()
}
await browser.close()
