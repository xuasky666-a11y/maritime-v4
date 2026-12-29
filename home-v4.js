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
