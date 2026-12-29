/* Product teams can supply approved embed URLs and public experiment addresses here. */
export const productUrls={knowledge:'',questions:'',program:'',learning:''}
export const experimentUrls={chart:'',engine:'',signal:'',guest:''}
export const products=[
 {id:'knowledge',title:'知识图谱',image:'@knowledge.png'},
 {id:'questions',title:'问题图谱',image:'@questions.png'},
 {id:'program',title:'专业图谱'},
 {id:'learning',title:'学习地图'}
]

const nodes=[
 ['航海技术','船舶定位与导航','船舶值班与避碰','海船三副'],
 ['轮机工程技术','船舶柴油机','轮机维护与修理','海船三管轮'],
 ['船舶电子电气技术','船舶电气','船舶机舱自动化','船舶电子电气员'],
 ['国际邮轮乘务管理','邮轮前厅服务与管理','邮轮客舱服务与管理','邮轮宾客服务员']
]
const paths=[
 ['定位与航线','读海图并对照训练航迹','船舶定位与导航 / 航海仪器'],
 ['值班与避碰','识别会遇局面，整理驾驶台信息','船舶值班与避碰 / 航海气象与观测'],
 ['货运与甲板','了解积载与设备检查','海上货物运输 / 船舶结构与设备'],
 ['岗位综合训练','结合驾驶、货运和船舶管理任务','高职阶段三副岗位综合技能训练']
]
export function mockProduct(id){
 const program=id==='program'
 const body=program?nodes.map(([name,a,b,job])=>`<details><summary>${name}</summary><div><b>课程</b><p>${a} · ${b}</p><b>典型岗位</b><p>${job}</p></div></details>`).join('')
 :paths.map(([name,desc,c],i)=>`<details ${i===0?'open':''}><summary>${name}</summary><div><p>${desc}</p><b>${c}</b></div></details>`).join('')
 return `<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>
 *{box-sizing:border-box}body{margin:0;padding:clamp(14px,4vw,46px);font:15px/1.6 "PingFang SC",sans-serif;color:#15334d;background:#edf6fc}main{max-width:1200px;margin:auto}small{color:#346789}h1{font-size:clamp(24px,4vw,34px);margin:0 0 18px}section{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}details{background:white;border:1px solid #c9e2f2;border-radius:12px;overflow:hidden}summary{cursor:pointer;padding:12px 15px;color:#12567e;font-weight:600}details[open] summary{background:#e0f2fc}details div{padding:12px 15px}b{color:#15699b}p{margin:3px 0 9px}@media(max-width:560px){section{grid-template-columns:1fr}}
 </style><main><small>航海技术专业群 · 培养方案演示</small><h1>${program?'专业与岗位关系':'海船三副学习地图'}</h1><section>${body}</section></main></html>`
}

// 内嵌模块配置（每个元素在页面上渲染为一个独立的内嵌模块区块，标题使用对应的模块名）：
// id: 页面锚点（第一项 sEmbed 对应顶部导航「图谱与地图」）；title: 模块标题；en: 英文小标；src: 内嵌网页地址；image: 若临时想放图片演示，填 './文件名.png' 即可优先显示图片。
export const embedSections=[
 {id:'sEmbed',title:'岗位图谱',en:'POSITION GRAPH',src:'https://graph-engine.mh.chaoxing.com/graph-vue/engine/index.html#/graphMode/hierarchyMap?fid=8759&mapId=533801&enc=5d845d037932e8517dc4b6a040629691&wfwfid=8759&websiteId=982048',image:''},
 {id:'sAbility',title:'能力图谱',en:'ABILITY GRAPH',src:'https://psp-zelda.chaoxing.com/edu-plan-v2/frontv3/learningPathGraph?graphType=0&fid=8759&majorCode=500301&year=2025&type=1&wfwfid=8759&websiteId=982048',image:''},
 {id:'sCourseMap',title:'课程地图',en:'COURSE MAP',src:'https://psp-zelda.chaoxing.com/edu-plan-v2/frontv3/courseRelationGraph?fid=8759&majorCode=500301&themeColor=1E7CFF&grade=2025&unh=1&isStopMouseWheel=1&theme=0&enc=fc319f53e81ce006285fabcfed93f672',image:''},
 {id:'sCourseGraph',title:'课程图谱',en:'COURSE GRAPH',src:'https://mooc2-ans.chaoxing.com/topic-ans/knowgraph/index.html#/knowledgeMap/frameKnowledgeGraph?courseid=260248682&enc=21309be01a4e7aa1333919a0ec115f18&timeStamp=1798525581762&previewMode=1&hideHead=1&modeType=1&unh=1&theme=0&isStopMouseWheel=1&themeColor=1E7CFF',image:''}
]
// 备用内嵌地址（如需替换上面某项的 src 即可）：
// 专业群图谱：https://graph-engine.mh.chaoxing.com/graph-vue/engine/index.html#/graphMode/hierarchyMap?fid=8759&mapId=1682142&enc=43235bf344514ad7cb5049b4f487f576&isNotProxy=true&wfwfid=8759&websiteId=982048
// 校级 3D 专业知识图谱：https://psp-zelda.chaoxing.com/edu-plan-v2/frontv3/3dSchoolGraph?fid=8759&maorCode=500301K&year=2025&enc=13bb071dd47d719c047bcb534ba0cdb6
