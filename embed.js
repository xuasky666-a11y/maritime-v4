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

// 内嵌网页模块配置：
// 1. 默认展示下方 embedPages 中的真实内嵌产品地址（扒自原型站 https://zimchhjs.mh.chaoxing.com/ 岗位能力分析栏目，可直接内嵌、免登录）。
// 2. 若后续只想放一张图片做演示：把图片放入 public/，并将 embedImage 改为 './文件名.png'，容器会优先显示该图片。
export const embedPages=[
 {id:'job',title:'岗位地图',src:'https://graph-engine.mh.chaoxing.com/graph-vue/engine/index.html#/graphMode/hierarchyMap?fid=8759&mapId=533801&enc=5d845d037932e8517dc4b6a040629691&wfwfid=8759&websiteId=982048'},
 {id:'learn',title:'学习地图',src:'https://psp-zelda.chaoxing.com/edu-plan-v2/frontv3/learningPathGraph?graphType=0&fid=8759&majorCode=500301&year=2025&type=1&wfwfid=8759&websiteId=982048'},
 {id:'course',title:'课程地图',src:'https://psp-zelda.chaoxing.com/edu-plan-v2/frontv3/courseRelationGraph?fid=8759&majorCode=500301&themeColor=1E7CFF&grade=2025&unh=1&isStopMouseWheel=1&theme=0&enc=fc319f53e81ce006285fabcfed93f672'},
 {id:'major',title:'专业群图谱',src:'https://graph-engine.mh.chaoxing.com/graph-vue/engine/index.html#/graphMode/hierarchyMap?fid=8759&mapId=1682142&enc=43235bf344514ad7cb5049b4f487f576&isNotProxy=true&wfwfid=8759&websiteId=982048'}
]
// 备用内嵌地址（如需要可加入上方 embedPages）：校级 3D 专业知识图谱
// https://psp-zelda.chaoxing.com/edu-plan-v2/frontv3/3dSchoolGraph?fid=8759&maorCode=500301K&year=2025&enc=13bb071dd47d719c047bcb534ba0cdb6
export const embedImage=''
