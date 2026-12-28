import fs from 'node:fs'
import {createHash} from 'node:crypto'
import {SceneGraph} from '@open-pencil/scene-graph'
import {exportFigFile,parseFigFile} from '@open-pencil/core/io/formats/fig'
const g=new SceneGraph(),pg=g.getPages()[0],file='航海技术专业群-V4.fig'
g.updateNode(pg.id,{name:'航海技术专业群 · V4'})
const rgb=([r=0,b=0,c=0,a=1]=[])=>({r:r/255,g:b/255,b:c/255,a})
const fill=(bg=[255,255,255])=>({type:'SOLID',color:rgb(bg),visible:true,opacity:1})
const names={ask:'小航问答面板',picked:'问答模式',renew:'换一批',explore:'船舶探索入口',pulse:'热点',stats:'专业群数据底板',badge:'数据图标',plain:'功能按钮',I:'舱室定位点',legend:'专业分工说明卡',blue:'主按钮',foundation:'共同支撑底板',profile:'专业信息底板',rail:'专业导航',focus:'岗位课程高亮',routeNote:'学习路径提示',scene:'实训场景卡片','lucide lucide-arrow-up-right-icon statArrow':'查看数据来源',SECTION:'海蓝渐变背景',SPAN:'装饰线',BUTTON:'按钮底色',root:'专业群标题背景',base:'共同基础背景',search:'提问框',send:'发送按钮',FIGCAPTION:'图片遮罩',DIV:'内容底色',banner:'实训基地背景',switch:'切换栏',chosen:'选中专业',matrix:'课程表',lab:'实训场景卡片',key:'岗位课背景',B:'分类底色'}
let texts=0,ims=0
for(let w of [1920,390]){
 let d=JSON.parse(fs.readFileSync(w+'.json'))
 let frame=g.createNode('FRAME',pg.id,{name:(w===1920?'桌面端':'移动端')+' / 航海技术专业群 · '+w,x:w===1920?0:2080,y:0,width:w,height:d.height,fills:[fill()],clipsContent:true})
 for(let [i,p] of d.parts.entries()){
 let block=g.createNode('FRAME',frame.id,{name:'0'+(i+1)+'  '+p.name,x:p.x,y:p.y,width:p.width,height:p.height,fills:[],clipsContent:false})
 for(let [j,n] of p.nodes.entries()){
 let props={name:names[n.name]||n.name,x:n.x-p.x,y:n.y-p.y,width:n.width,height:n.height,fills:[],cornerRadius:n.radius||0}
 let type='RECTANGLE'
 if(n.kind==='text'){
 texts++;type='TEXT'
 let display=n.family.includes('JinBuTi'),din=n.family.includes('DIN')&&!/[一-鿿]/.test(n.name)
 let family=display?'DingTalk JinBuTi':din?(n.family.includes('D-DIN')?'D-DIN':'DIN'):'PingFang SC'
 let style=n.family.includes('D-DIN')?'DIN-Bold':display?'Regular':din?(n.weight>=600?'Bold':'Regular'):(n.weight>=600?'Semibold':n.weight>=500?'Medium':'Regular')
 Object.assign(props,{fontSize:n.size,fontFamily:family,fontStyle:style,fontWeight:display?400:din?(n.weight>=600?700:400):Math.min(n.weight,600),text:n.name,letterSpacing:{unit:'PIXELS',value:n.spacing},lineHeight:{unit:'PERCENT',value:n.lh},textAutoResize:n.multi?'HEIGHT':'WIDTH_AND_HEIGHT',fills:[fill(n.bg)]})
 }else if(n.kind==='image'){
 if(n.name==='SPAN')props.name='舱位标签'
 if(n.name.startsWith('lucide '))props.name='图标 / '+n.name.split(' ')[1].slice(7,-5)
 let src=n.src
 let bytes=fs.readFileSync(src?'../public/'+src:'assets/'+w+'-'+i+'-'+j+'.png')
 let hash=createHash('sha1').update(bytes).digest('hex')
 g.images.set(hash,new Uint8Array(bytes))
 props.fills=[{...fill(),type:'IMAGE',imageHash:hash,imageScaleMode:'FILL'}]
 if(src==='cut.jpg')props.blendMode='MULTIPLY'
 ims++
 }else{
 if(n.gradient){
 let [a,b]=n.gradient;if(n.name==='SPAN'){a=[143,230,255,.15];b=[143,230,255];props.name='标题装饰'}
 if(n.name==='SECTION'){a=[255,255,255];b=[227,243,255]}
 let vertical=['FIGCAPTION','DIV','SECTION'].includes(n.name)
 props.fills=[{...fill(),type:'GRADIENT_LINEAR',gradientStops:[{position:0,color:rgb(a)},{position:1,color:rgb(b)}],gradientTransform:vertical?{m00:0,m01:1,m02:0,m10:-1,m11:0,m12:1}:{m00:1,m01:0,m02:0,m10:0,m11:1,m12:0}}]
 }else if(n.bg[3]!==0)props.fills=[fill(n.bg)]
 if(n.border){props.strokes=[{...fill(n.stroke),weight:n.border,align:'INSIDE'}]}
 if(n.shadow)props.effects=[{type:'DROP_SHADOW',color:rgb([10,54,112,.09]),offset:{x:0,y:4},radius:14,spread:0,visible:true}]
 }
 if(n.shadow&&n.kind==='image')props.effects=[{type:'DROP_SHADOW',color:rgb([10,54,112,.09]),offset:{x:0,y:4},radius:14,spread:0,visible:true}]
 g.createNode(type,block.id,props)
 }
 }
}
let bytes=await exportFigFile(g)
fs.writeFileSync(file,bytes)
const back=await parseFigFile(new Uint8Array(fs.readFileSync(file)).buffer)
const walk=n=>[n,...back.getChildren(n.id).flatMap(walk)]
const nodes=walk(back.getPages()[0])
console.log('expected',texts,ims,'read',nodes.length,nodes.filter(n=>n.type==='TEXT').length,nodes.filter(n=>n.fills.some(f=>f.type==='IMAGE')).length,back.images.size)
console.log(nodes.filter(n=>n.type==='TEXT').slice(0,3).map(n=>[n.text,n.fontFamily,n.fontSize,n.letterSpacing]),nodes.filter(n=>n.type==='FRAME').map(n=>n.name))
