import {courses} from './content'

// 课程体系：按设计稿 5 列卡片位置映射真实课程与切图资产
export const featuredCourses=[
 {course:courses[0],cover:'@design/course-cover-1.jpg',badge:'专业核心课',tone:'core',term:2},
 {course:courses[6],cover:'@design/course-cover-2.jpg',badge:'专业核心课',tone:'core',term:1,coverH:182},
 {course:courses[12],cover:'@design/course-cover-3.jpg',badge:'专业基础课',tone:'base',term:2},
 {course:courses[13],cover:'@c13.jpg',badge:'专业核心课',tone:'core',term:2},
 {course:courses[18],cover:'@design/course-cover-5.jpg',badge:'专业基础课',tone:'base',term:2}
]
export function courseIntro(c){
 return `${c.summary}。涵盖${c.units.join('、')}等核心内容，结合真实岗位情境开展教学与实训。`
}
export function courseHours(c,fallback=16){return c.hours||fallback}
export function courseCredits(c,fallback=2){return c.credits||fallback}

// AI 资源中心：按设计稿 8 字标题规格与 3 行高亮摘要结构编写专业群智能体
export const aiAgents=[
 {title:'小航专业智能助手',icon:'@design/ai-icon-1.png',question:'如何成为三副？',parts:[['面向专业群学生与家长，整合四个专业的培养方案与课程数据，提供',0],['专业方向查询',1],['、',0],['课程设置解读',1],['与就业岗位分析。通过自然语言对话快速梳理从入学学习到岗位考证的完整成长路径。',0]]},
 {title:'航线避碰规划助手',icon:'@design/ai-icon-2.png',question:'如何成为三副？',parts:[['面向船舶驾驶与值班场景，结合电子海图、定位数据与会遇局面案例，辅助完成',0],['航线设计规划',1],['、',0],['避碰决策分析',1],['与瞭望报告生成。支持模拟航行复盘与驾驶台资源管理训练。',0]]},
 {title:'机舱动力运维助手',icon:'@design/ai-icon-3.png',question:'轮机专业学什么？',parts:[['面向船舶机舱动力设备运维，解析主辅机巡检读数与运行参数趋势，提供',0],['异常状态诊断',1],['、',0],['保养计划建议',1],['与交接班记录整理。帮助学生掌握典型故障排查思路与安全操作规程。',0]]},
 {title:'船舶电气排故助手',icon:'@design/ai-icon-4.png',question:'船舶电子电气技术就业方向',parts:[['面向船舶电站与通信导航系统，依据供电状态、自检记录与告警链路信息，提供',0],['故障线索梳理',1],['、',0],['排查步骤引导',1],['与维修报告撰写。覆盖船舶电气、机舱自动化等核心课程情境。',0]]},
 {title:'邮轮服务训练助手',icon:'@design/ai-icon-5.png',question:'邮轮专业学什么？',parts:[['面向国际邮轮前厅、客舱与餐饮服务场景，模拟多类型旅客问询与特殊需求，提供',0],['接待话术指导',1],['、',0],['跨文化沟通建议',1],['与客舱协调方案。通过角色扮演训练提升宾客满意度与服务规范性。',0]]},
 {title:'海员适任考证助手',icon:'@design/ai-icon-6.png',question:'三管轮要学什么？',parts:[['面向三副、三管轮、电子电气员等适任证书备考，梳理考试科目要求与岗位能力标准，提供',0],['考点知识问答',1],['、',0],['薄弱环节分析',1],['与阶段复习规划。衔接共享安全课程与专业核心课程重点内容。',0]]}
]

// 热门知识点：按设计稿标签云的精确像素坐标、胶囊规格与字数放置航海核心知识点
export const hotTags=[
 {x:37.6,y:89.6,w:172,h:40,kind:'plain',op:0.7,text:'船舶定位与导航技术',cid:0,icon:'@design/tag-blue.svg',is:20,fs:14,px:12,gap:2},
 {x:231,y:73.7,w:174,h:40,kind:'purple',text:'海船值班与避碰实务',cid:1,icon:'@design/tag-purple.svg',is:20,fs:14,px:12,gap:4},
 {x:99.6,y:141.7,w:238,h:56,kind:'blue',text:'船舶柴油机结构与原理',cid:6,icon:'@design/tag-blue.svg',is:24,fs:16,px:24,gap:6},
 {x:141,y:244.3,w:222,h:52,kind:'teal',text:'船舶电气设备维护管理',cid:12,icon:'@design/tag-teal.svg',is:22,fs:15,px:22,gap:6},
 {x:444.3,y:221.9,w:174,h:40,kind:'purple',text:'船舶机舱自动化控制',cid:13,icon:'@design/tag-purple.svg',is:20,fs:14,px:12,gap:4},
 {x:457.6,y:146.5,w:184,h:40,kind:'plain',op:1,text:'船舶结构与设备',cid:5,icon:'@design/tag-blue.svg',is:20,fs:14,px:12,gap:2}
]

// 概况船剖面定位点：相对 1072×480 剖面舞台的精确坐标（1920 稿基准）
const px=v=>+(v/1072*100).toFixed(4),py=v=>+(v/480*100).toFixed(4)
export const overviewMarkers=[
 {label:'驾驶台',kind:'bridge',x:px(56),y:py(65.5),lineX:px(164),lineY:py(91.5),lineW:px(122),lineH:py(51.5),dotX:px(277),dotY:py(137.9)},
 {label:'机舱',kind:'engine',dotX:px(864),dotY:py(297.9),lineX:px(872),lineY:py(315.9),lineH:py(68),labelX:px(829),labelY:py(383.9)},
 {label:'集控室',kind:'control',dotX:px(407),dotY:py(337),lineX:px(415),lineY:py(355),lineH:py(73),labelX:px(362),labelY:py(428)},
 {label:'旅客服务区',kind:'guest',labelX:px(681),labelY:0,lineX:px(754),lineY:py(52),lineH:py(100),dotX:px(746),dotY:py(152)}
]

// 岗位路径海图站点：相对 1280×184 海图容器的精确坐标
export const routePositions=[
 {left:86.2,top:76,w:95},
 {left:445.8,top:40,w:95},
 {left:781.2,top:80,w:95},
 {left:1111.2,top:44,w:82}
]

// 内嵌网页模块（浅色版图谱模式）内嵌文档
export function lightGraphDoc(initialTab=0){
 const progs=[
  ['航海技术','海船三副 · 港航服务人员',['船舶定位与导航','船舶值班与避碰','航海气象与观测','海上货物运输'],'#0b6ff2'],
  ['轮机工程技术','海船三管轮 · 值班机工',['船舶柴油机','船舶辅机','轮机维护与修理','船舶电气设备'],'#0ea5c8'],
  ['船舶电子电气技术','船舶电子电气员 · 电子技工',['船舶电气','船舶机舱自动化','通信导航系统','船舶电气控制'],'#6657f5'],
  ['国际邮轮乘务管理','邮轮宾客服务员 · 邮轮领队',['邮轮前厅服务与管理','邮轮客舱服务与管理','邮轮餐饮服务与管理','邮轮实用英语'],'#17a673']
 ]
 const info={'船舶定位与导航':'对应海船三副定位与航线能力，学习海图识读、船位测定与航迹推算。','船舶值班与避碰':'对应海船三副值班与避碰能力，训练会遇局面判断与驾驶台协作。','船舶柴油机':'轮机工程技术核心课，学习主辅机结构、运行管理与巡检维护。','邮轮前厅服务与管理':'邮轮乘务核心课，训练登轮接待、前台问询与宾客需求协调。'}
 const cards=progs.map(([name,job,cs,col])=>`<section class="branch" style="--c:${col}"><div class="bhead"><b>${name}</b><span>${job}</span></div><div class="bcs">${cs.map(c=>`<button data-course="${c}" data-info="${info[c]||'本课程支撑专业核心岗位能力，配套课程导读与情境实训任务。'}" onclick="document.querySelectorAll('.bcs button').forEach(x=>x.classList.remove('sel'));this.classList.add('sel');document.getElementById('detail').textContent='【'+this.dataset.course+'】'+this.dataset.info">${c}</button>`).join('')}</div></section>`).join('')
 const steps=[['定位与航线','海图识读、船位测定与航线设计','船舶定位与导航 / 航海仪器'],['值班与避碰','会遇局面判断与驾驶台资源管理','船舶值班与避碰 / 航海气象与观测'],['货运与甲板','货物积载系固与甲板设备检查','海上货物运输 / 船舶结构与设备'],['岗位综合训练','适任综合技能与船上岗位实习','三副岗位综合技能训练']]
 const tabJs="document.querySelectorAll('.tabs button').forEach(x=>x.classList.remove('on'));this.classList.add('on');document.getElementById('v0').classList.toggle('on',this.dataset.v==='0');document.getElementById('v1').classList.toggle('on',this.dataset.v==='1')"
 return `<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>
 *{box-sizing:border-box}body{margin:0;font-family:"PingFang SC","Microsoft YaHei",sans-serif;background:linear-gradient(180deg,#f6faff,#eef6ff);color:#0d2d56;padding:34px 36px}
 .top{display:flex;justify-content:space-between;align-items:center;margin-bottom:24px}
 .tabs{display:inline-flex;background:#e7f1fe;border-radius:12px;padding:4px;gap:4px}.tabs button{border:0;background:transparent;padding:10px 22px;border-radius:9px;font-size:15px;font-weight:600;color:#456484;cursor:pointer}.tabs button.on{background:#fff;color:#0868e6;box-shadow:0 2px 8px rgba(20,80,160,.1)}
 .tip{font-size:13px;color:#64809f}.view{display:none}.view.on{display:block}
 .map{display:grid;grid-template-columns:repeat(4,1fr);gap:24px;margin-top:28px}
 .branch{background:#fff;border:1px solid #e1ecfa;border-top:4px solid var(--c);border-radius:16px;padding:26px 24px;box-shadow:0 8px 24px rgba(20,70,140,.05)}
 .bhead b{display:block;font-size:18px;color:#0d2d56;margin-bottom:8px}.bhead span{display:inline-block;font-size:12px;color:var(--c);background:rgba(11,111,242,.08);padding:4px 9px;border-radius:6px}
 .bcs{display:grid;gap:14px;margin-top:24px}.bcs button{border:1px solid #e3eefc;background:#f5faff;border-radius:10px;padding:15px 14px;font-size:14px;color:#24476e;text-align:left;cursor:pointer}.bcs button:hover,.bcs button.sel{background:var(--c);color:#fff;border-color:var(--c)}
 .banner{background:linear-gradient(100deg,#0b66d6,#1495f2);color:#fff;border-radius:16px;padding:24px 28px;display:flex;justify-content:space-between;align-items:center}.banner h2{margin:0 0 8px;font-size:24px}.banner p{margin:0;opacity:.88;font-size:14px}
 .steps{display:grid;grid-template-columns:repeat(2,1fr);gap:20px;margin-top:22px}.step{background:#fff;border:1px solid #e1ecfa;border-radius:16px;padding:22px;display:flex;gap:18px;align-items:flex-start}
 .num{width:44px;height:44px;border-radius:50%;background:linear-gradient(135deg,#008fff,#0057ef);color:#fff;font-size:20px;font-weight:700;display:grid;place-items:center;flex:none}
 .sc h3{margin:0 0 8px;font-size:19px}.sc p{margin:0 0 12px;color:#5b7592;font-size:14px}.sc2{font-size:13px;color:#0868e6;background:#eef6ff;padding:7px 12px;border-radius:8px}
 #detail{margin-top:26px;font-size:14px;color:#27527d;padding:16px 20px;background:#fff;border:1px solid #e3eefc;border-radius:12px}
 .footpath{margin-top:24px;display:flex;align-items:center;justify-content:space-between;background:linear-gradient(90deg,#eaf4ff,#f5faff);border:1px solid #d8ebff;border-radius:14px;padding:20px 24px;font-size:14px;color:#1b4f82}.footpath b{color:#0868e6;font-size:15px}
 @media(max-width:900px){.map{grid-template-columns:repeat(2,1fr)}.steps{grid-template-columns:1fr}body{padding:16px}}
 </style>
 <div class="top"><div class="tabs"><button class="${initialTab===0?'on':''}" data-v="0" onclick="${tabJs}">专业图谱</button><button class="${initialTab===1?'on':''}" data-v="1" onclick="${tabJs}">学习地图</button></div><span class="tip">航海技术专业群 · 浅色版图谱视图</span></div>
 <div class="view ${initialTab===0?'on':''}" id="v0">
  <div class="banner"><div><h2>专业与岗位课程关系图谱</h2><p>点击专业课程节点，查看对应岗位能力与培养方向</p></div><div>4 个专业方向 · 核心课程与岗位联动</div></div>
  <div class="map">${cards}</div><div id="detail">点击上方课程节点查看关联信息。</div>
  <div class="footpath"><b>学习路径指引</b><span>公共基础与安全课 → 专业核心课 → 岗位综合实训 → 适任证书与顶岗实习</span></div>
 </div>
 <div class="view ${initialTab===1?'on':''}" id="v1">
  <div class="banner"><div><h2>海船三副岗位成长学习地图</h2><p>依据培养方案整理的进阶学习路径，循序渐进掌握岗位核心能力</p></div><div>四阶段进阶路线</div></div>
  <div class="steps">${steps.map(([t,s,c],i)=>`<div class="step"><div class="num">${i+1}</div><div class="sc"><h3>${t}</h3><p>${s}</p><div class="sc2">${c}</div></div></div>`).join('')}</div>
 </div>`
}
