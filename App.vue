<script setup>
import {ref,computed,onMounted,onUnmounted,nextTick} from 'vue'
import {ArrowUpRight,ArrowRight,ArrowUp,ChevronRight,ChevronLeft,ChevronsDown,Sparkles,Menu,X,Plus,Anchor,Layers,Send,BookOpen,Compass,Network,RotateCw,Clock3,GraduationCap,Award,Check,MapPin,Phone,Calendar,Monitor,ScrollText,Info,Expand} from 'lucide-vue-next'
import {majors,sim} from './data'
import {courses,profiles,jobs,cruiseLibrary} from './content'
import {labs,baseReport} from './labs'
import {experimentUrls,embedSections} from './embed'
import {useRollNumber} from './useRollNumber'
import {featuredCourses,courseIntro,courseHours,courseCredits,aiAgents,overviewMarkers} from './home-v4'

const nav=['首页','专业群概况','专业建设','课程建设','岗位学习路径','虚拟仿真','图谱与地图']
const navTargets=['s0','s1','s2','s3','s4','s5','sEmbed']
const active=ref(0),menu=ref(false),solid=ref(false),idx=ref(0),metric=ref(0),tab=ref(0),stats=ref()
const m=computed(()=>majors[idx.value]),nums=useRollNumber(stats,[4,8,24,17],900)
const labels=['群内专业','共享安全课程','岗位课程','仿真覆盖课程'],units=['个','门','项','门']
const asset=s=>s.startsWith('@')?'./'+s.slice(1):s

const contexts=[
 ['航行安全','驾驶台根据海图、气象与船舶动态制定航行计划。靠离泊时，驾驶员向机舱传达车令，和轮机员协同调整推进动力。','远洋运输 · 港航服务'],
 ['动力运维','机舱为全船提供推进动力和辅助用能。轮机员执行驾驶台的车令，与电子电气员一起保障动力设备稳定运行。','船舶运营 · 机务管理'],
 ['智能船舶','集控室连接船舶电站、机舱自动化系统和通信导航设备。电子电气员维护信号与供电，让驾驶台和机舱保持联络。','智能航运 · 船舶装备'],
 ['海上文旅','旅客服务区连接前厅、客舱与餐饮部门。乘务人员协调旅客需求，在航程变动时配合驾驶台向旅客传达信息。','国际邮轮 · 海洋旅游']
]
const context=computed(()=>contexts[idx.value])
const profile=computed(()=>profiles[idx.value])
const numbers=computed(()=>profile.value.metrics[metric.value]||profile.value.metrics[0])
const ratio=computed(()=>Math.round(numbers.value[3]/numbers.value[2]*1000)/10)
const introText=computed(()=>m.value.desc+'专业依托'+m.value.lab+'开展情境化训练，'+m.value.task)
const programMetrics=computed(()=>[['基本学制',Clock3,idx.value===0?5:3,'年'],['毕业学分',GraduationCap,numbers.value[1],'分'],['培养总学时',BookOpen,numbers.value[2],'学时'],['实践学时',Anchor,numbers.value[3],'学时']])

const dialog=ref(),mode=ref(''),question=ref(''),chats=ref([]),chatbox=ref(),askInput=ref(),userMenu=ref(false)
const suggestions=[['如何成为三副？','轮机专业学什么？','有哪些仿真实训？'],['邮轮专业学什么？','电气专业就业方向？','有哪些共享课？'],['航海技术学几年？','三管轮要学什么？','有哪些专业？']]
const round=ref(0),hints=computed(()=>suggestions[round.value]),type=ref(0),prompts=['向小航提问，了解专业、课程与就业方向','搜索课程，如「船舶电气」','输入岗位，如「三副」']

let ticking=false
function spy(){
 ticking=false
 if(lab.value)return
 solid.value=scrollY>40
 let curId='s0'
 document.querySelectorAll('.v4-main > section').forEach(sec=>{if(sec.getBoundingClientRect().top<=Math.max(innerHeight*0.35,180))curId=sec.id})
 if(['sAbility','sCourseMap','sCourseGraph','sAi'].includes(curId)){active.value=6;return}
 const i=navTargets.indexOf(curId)
 if(i>=0)active.value=i
}
onMounted(()=>{spy();window.addEventListener('scroll',()=>{if(!ticking){ticking=true;requestAnimationFrame(spy)}},{passive:true})})

function goSection(id){
 menu.value=false;userMenu.value=false
 nextTick(()=>{
  const el=document.getElementById(id)
  if(!el)return
  let top=0
  if(id!=='s0'){
   const wrap=pcWrapRef.value,stage=pcStageRef.value
   const scaleOn=document.documentElement.classList.contains('pc-scale-on')
   const s=scaleOn?window.innerWidth/1920:1
   const hbSolid=100*s // 吸顶后 header 的视觉高度
   if(scaleOn&&wrap&&stage){
    const wrapDocTop=wrap.getBoundingClientRect().top+window.scrollY
    top=wrapDocTop+(el.getBoundingClientRect().top-stage.getBoundingClientRect().top)-hbSolid
   }else{
    top=window.scrollY+el.getBoundingClientRect().top-hbSolid
   }
  }
  const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches
  window.scrollTo({top:Math.max(0,top),behavior:reduce?'instant':'smooth'})
 })
}
function goNav(i){active.value=i;goSection(navTargets[i])}
function select(i){idx.value=(i+4)%4;metric.value=0;tab.value=0}

function open(v){userMenu.value=false;mode.value=v;dialog.value.showModal();if(v==='小航 · 专业群智能助手')nextTick(()=>askInput.value?.focus())}
function showPlan(i){if(i!==idx.value)select(i);open('培养方案摘要')}
function ask(q){
 q=(q||'').trim();open('小航 · 专业群智能助手');if(!q)return
 let i=[/三副|驾驶|航海技术(?!专业群)|五年|水手/,/轮机|三管轮|柴油|动力/,/电子|电气|通信|电站/,/邮轮|乘务|餐饮|客舱/].findIndex(r=>r.test(q))
 let a='',target='s2',b=majors[i>=0?i:idx.value]
 if(/安全|共享/.test(q)){a='课程图列出八项基础安全教育，包括'+sharedText+'。';target='s3'}
 else if(/仿真|实训|模拟/.test(q)){a=i<0?'可以从驾驶台、机舱、通信导航和邮轮服务四个场景了解实训。2024 年校方披露，仿真资源覆盖 17 门专业核心课程。':b.lab+'。'+b.task;target='s5'}
 else if(/哪些专业|几个专业|组成|专业群|什么专业/.test(q)&&i<0){a=majors.map(v=>v.name+'负责'+v.role).join('，')+'。'}
 else if(/师资|老师|教师|学时|学制|荣誉|几年/.test(q)){a=b.name+'（'+b.year+'），总学时为 '+b.hours+'。'+b.award+'。按培养方案要求，'+b.teacher;target='s2'}
 else if(/课程|学什么|学哪些/.test(q)){a=b.name+'方向的岗位课程有'+b.courses.join('、')+'。';target='s3'}
 else if(i>=0||/就业|岗位|证书/.test(q)){a='以'+b.name+'为例，面向'+b.job+'、'+b.other+'等岗位。可先学习《'+b.courses[0]+'》，再通过'+b.train+'训练提升'+b.skill+'能力。相关证书为'+b.cert+'，具体取证条件以主管部门规定为准。';target='s4'}
 else a='现有资料还不能回答这个问题。可以问我四个专业的课程、师资要求、就业方向或实训内容。'
 chats.value.push({q,a,target,i:i>=0?i:idx.value});question.value='';nextTick(()=>{if(chatbox.value)chatbox.value.scrollTop=chatbox.value.scrollHeight})
}
const sharedText='个人求生、船舶防火与灭火、基本急救、个人安全与社会责任、精通救生艇筏和救助艇、高级消防、海上精通急救、船舶保安意识与职责'
function search(q){
 if(!type.value)return ask(q)
 q=(q||'').trim()
 if(!q.trim()){question.value=type.value===1?'船舶电气':'三副';q=question.value}
 open('小航 · 专业群智能助手')
 const found=type.value===1?courses.filter(c=>c.title.includes(q)):jobs.filter(j=>j.title.includes(q))
 const results=found.map(v=>v.title)
 if(!results.length)results.push('未找到匹配项。可试试「导航」「邮轮」或「三副」。')
 chats.value.push({q,a:results.join('、'),target:type.value===1?'s3':'s4',i:found[0]?.major??idx.value,job:found[0]})
 question.value=''
}
function followChat(c){if(c.target==='s4'&&c.job)chooseJob(c.job);select(c.i);goSection(c.target)}

const selectedCourse=ref(courses[0]),exercise=ref(false)
function showCourse(c){selectedCourse.value=c;exercise.value=false;open('课程导读')}
const query=ref(''),category=ref('全部课程'),page=ref(0)
const matches=computed(()=>courses.filter(c=>c.title.includes(query.value.trim())&&(category.value==='全部课程'||(category.value==='已接入门户'&&c.url)||category.value===c.kind)))
const pages=computed(()=>Math.ceil(matches.value.length/8))
const visibleCourses=computed(()=>matches.value.slice(page.value*8,page.value*8+8))
function resetCourses(){query.value='';category.value='全部课程';page.value=0}
const job=ref(jobs[0]),mapStage=ref(0)
const jobStage=computed(()=>job.value.stages[mapStage.value]||job.value.stages[0])
function chooseJob(j){job.value=j;mapStage.value=0}
function openJobFromList(j){chooseJob(j);dialog.value.close();nextTick(()=>goSection('s4'))}
// 最新 Figma 1260×184 海图 4 个站点容器位置（相对海图容器左上角）
const routePosV4=[{left:86.25,top:76},{left:445.75,top:40},{left:781.25,top:80},{left:1104.75,top:44}]
// 进入关联课程：当前站核心课程优先，不足 4 门时按岗位学习顺序补充未出现的真实课程，避免原稿复制占位造成的重复
const stageCourseList=computed(()=>{
 const seen=new Set(),out=[]
 for(const list of [jobStage.value.courses,...job.value.stages.map(s=>s.courses)]){
  for(const c of list){if(c&&!seen.has(c.id)){seen.add(c.id);out.push(c);if(out.length>=4)return out}}
 }
 return out
})

// 专业建设：封面与右侧悬停预览大图配置
const pbCovers=['@design/major-cover.png','@design/course-cover-2.jpg','@design/course-cover-3.jpg','@design/course-cover-5.jpg']
const pbTags=['2025 级','中高职一体化','五年制']
const portalImgs=['@design/portal-preview-1.png','@design/portal-preview-2.jpg','@design/portal-preview-3.jpg','@design/portal-preview-4.jpg']
const portalThumbs=['@design/portal-thumb-1.png','@design/portal-thumb-2.png','@design/portal-thumb-3.png','@design/portal-thumb-4.png']
const portalHover=ref(-1)
const currentPortalSrc=computed(()=>asset(portalImgs[portalHover.value>=0?portalHover.value:0]))
// 海图 4 站点定位图钉与标签位置（按最新 Figma 1260×184 契约）
const pinImgs=['@design/pin-1.png','@design/pin-2.png','@design/pin-3.png','@design/pin-4.png']
const stationBoxes=[{left:170,top:62.23,tx:71.2,ty:64.27},{left:433,top:28.54,tx:80,ty:60.4},{left:733,top:38.66,tx:71.2,ty:64.38},{left:988,top:45.5,tx:73.25,ty:60.46}]

const labIdx=ref(0),labExpand=ref(false)
const labDetail=computed(()=>labs[labIdx.value])
const labSummaries=[
 '依托国家级现代航运虚拟仿真实训基地，本实训面向电子海图显示与信息系统应用及航线复核岗位能力要求，学生基于电子海图模拟系统，比对训练海图计划航线 A→B→C 与船舶实际回放轨迹 A→B→D，在接近真实的值班环境中掌握海图读图、航迹监控与航次计划复核方法。实训按照“核对航点—标记异常—提交记录”三步递进任务展开：首先回放航迹找出计划与实际航向出现分歧的具体航段，随后完整标记并保留计划终点与回放终点的对应信息以便复盘定位，最后依据证据链提交“B 后轨迹与计划存在差异，原因待查”的客观结论，严格区分轨迹偏离现象与未经证实的设备故障原因。全程训练学生严谨的数据比对意识、规范的航行记录习惯与风险预控能力，为电子海图显示与信息系统、船舶定位与导航等后续核心课程学习打下坚实基础。',
 '依托国家级现代航运虚拟仿真实训基地机舱模拟系统，本实训面向船舶轮机值班与机舱设备巡检岗位能力要求，学生连续阅读 09:00、09:15、09:30 三个时间节点的模拟巡检记录（冷却读数由 72 升至 76 再升至 82），在仿真运行工况中观察关键参数的变化趋势与异常征兆。实训围绕“读趋势—选记录—交接复核”三个核心环节展开：首先准确判断冷却参数呈逐次上升的变化趋势，随后筛选包含时间、指标与完整序列的有效记录而非孤立读数，最后在跨班次交接场景中形成“记录呈上升趋势，需对照设备资料复核”的严谨结论，避免未经证实直接断定故障原因或省略下一次巡检。通过零风险仿真环境训练，学生掌握数据驱动的状态分析与规范化交接流程，为船舶柴油机维护与轮机故障诊断等课程学习建立直观认知。',
 '依托国家级现代航运虚拟仿真实训基地通信导航实训平台，本实训面向船舶电子电气员日常排故与信号链路维护岗位需求，学生综合观察面板电源指示（持续正常）、终端本地自检（未显示异常）与链路状态回放（下线后未恢复）三类记录，在复杂设备面板信息中剥离干扰、逐条梳理告警线索。实训分为“识别线索—对照记录—编写告警摘要”三步任务：首先锁定“链路回放”这一直接描述当前异常的关键证据，随后利用状态变化时间戳与终端日志及其他事件进行交叉对照以定位异常时段，最后编写“链路异常，供电和自检记录正常”的客观告警摘要，坚持故障根因仍需进一步验证的科学原则。实训着重培养学生由表及里、证据驱动的故障排查思维与标准化记录能力，全面提升船舶通信导航系统运行维护水平。',
 '依托国家级现代航运虚拟仿真实训基地邮轮乘务模拟舱，本实训面向国际邮轮前厅接待与客舱协调服务岗位场景，学生在旅客提出更换相邻客舱、当前预订有效而可用舱位待核查的真实服务情境中完成全流程服务闭环。实训按照“确认需求—部门交接—记录结果”三步递进展开：接待人员首先核对预订与订单信息、准确确认旅客换舱诉求而不轻率口头承诺，随后由前厅向客舱部门规范提交可用舱位查询并记录回复（而非让旅客自行寻找或参考其他航次结果），在暂未获得明确回复时规范记录为“待核查”状态并向旅客说明后续反馈方式，严禁擅自将原客舱标记为已取消。实训全程贯穿邮轮服务礼仪、跨部门协同沟通与服务风险留痕意识，训练学生在信息不完全条件下规范应对旅客特殊需求的能力，为邮轮前厅服务与管理等课程学习做好铺垫。'
]
const labCoreText=computed(()=>labSummaries[labIdx.value])
const labIntroText='为深化产教融合、推动校企协同育人，航海技术专业构建了校内外联动的实训基地体系，为专业人才培养提供实践支撑。\n校内实训基地聚焦专业职业能力训练，覆盖理论与实践一体化教学、综合实训、岗位实习等核心环节，既能满足专业日常实训项目开展需求，也可承接职业资格鉴定与社会培训等业务。校外实训基地则承担专业相关课程教学与实践项目实训任务，助力学生对接行业岗位需求。'
const labIntroPlain='为深化产教融合、推动校企协同育人，航海技术专业构建了校内外联动的实训基地体系，为专业人才培养提供实践支撑。校内实训基地聚焦专业职业能力训练，覆盖理论与实践一体化教学、综合实训、岗位实习等核心环节，既能满足专业日常实训项目开展需求，也可承接职业资格鉴定与社会培训等业务。校外实训基地则承担专业相关课程教学与实践项目实训任务，助力学生对接行业岗位需求。'
const hasExt=item=>!!experimentUrls[item.id]
const experimentUrlFor=item=>experimentUrls[item.id]||('#lab/'+item.id)

const lab=ref(null),labStep=ref(0),labChoice=ref(null),labScore=ref(0),evidence=ref(-1)
const labStage=computed(()=>lab.value?.stages[labStep.value])
const labFinished=computed(()=>lab.value&&labStep.value===lab.value.stages.length)
function resetLab(){labStep.value=0;labChoice.value=null;labScore.value=0;evidence.value=-1}
function syncLab(){
 const current=labs.find(v=>location.hash==='#lab/'+v.id)||null
 const returning=lab.value&&!current
 if(lab.value?.id===current?.id)return
 lab.value=current
 resetLab()
 if(current)nextTick(()=>{window.scrollTo(0,0);document.getElementById('labTitle')?.focus({preventScroll:true})})
}
function submitLab(i){if(labChoice.value!==null)return;labChoice.value=i;if(i===labStage.value[3])labScore.value++}
function nextLabStep(){labStep.value++;labChoice.value=null}
function exitLab(){location.hash='s5'}
function labCourse(){
 const c=courses[lab.value.course]
 history.replaceState(null,'',location.pathname+location.search+'#s5')
 lab.value=null
 nextTick(()=>{window.scrollTo(0,0);showCourse(c)})
}
onMounted(()=>{syncLab();window.addEventListener('hashchange',syncLab)})

// 首屏动态背景视频：显式确保静音属性后自动循环播放（遵循减少动态偏好）
const heroVideoRef=ref(null)
onMounted(()=>{
 nextTick(()=>{
  const v=heroVideoRef.value
  if(!v)return
  v.muted=true;v.defaultMuted=true
  const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if(reduce){v.removeAttribute('autoplay');v.pause();v.currentTime=0}
  else{const p=v.play();if(p&&p.catch)p.catch(()=>{})}
 })
})

// 1. 所有模块进入视口出现动效（原生 IntersectionObserver，仅播一次，动画结束 transform 归零）
let revealObserver=null
onMounted(()=>{
 const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches
 if(!reduce&&'IntersectionObserver' in window){
  const secs=Array.from(document.querySelectorAll('.v4-main > section')).filter(el=>el.id!=='s0')
  secs.forEach(el=>el.classList.add('sec-reveal'))
  revealObserver=new IntersectionObserver(entries=>{
   entries.forEach(en=>{if(en.isIntersecting){en.target.classList.add('sec-shown');revealObserver.unobserve(en.target)}})
  },{threshold:0.08,rootMargin:'0px 0px -30px 0px'})
  secs.forEach(el=>revealObserver.observe(el))
  document.getElementById('s0')?.classList.add('hero-enter')
 }
})
onUnmounted(()=>{if(revealObserver)revealObserver.disconnect();if(shipRaf)cancelAnimationFrame(shipRaf)})

// 2. 船体剖面悬停「整船跟随视差轻移 + 轻微 3D 视角倾斜」（帧率无关阻尼插值，标注同步平移保持对位）
const ovMarksRef=ref(null)
const shipTarget={x:0,y:0,rx:0,ry:0}
const shipCur={x:0,y:0,rx:0,ry:0}
let shipRaf=0,shipLast=0
function stepShip(now){
 const dt=shipLast?Math.min(50,now-shipLast):16
 shipLast=now
 const a=1-Math.exp(-dt/105)
 let moving=false
 for(const k of ['x','y','rx','ry']){
  const d=shipTarget[k]-shipCur[k]
  if(Math.abs(d)>0.015){shipCur[k]+=d*a;moving=true}else{shipCur[k]=shipTarget[k]}
 }
 const img=document.querySelector('.ov-ship-img')
 if(img){
  const {x,y,rx,ry}=shipCur
  img.style.transform=(Math.abs(x)+Math.abs(y)+Math.abs(rx)+Math.abs(ry)<0.02)?'none':`perspective(1200px) translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`
 }
 if(ovMarksRef.value){
  ovMarksRef.value.style.transform=(Math.abs(shipCur.x)+Math.abs(shipCur.y)<0.02)?'none':`translate3d(${shipCur.x.toFixed(2)}px,${shipCur.y.toFixed(2)}px,0)`
 }
 if(moving)shipRaf=requestAnimationFrame(stepShip)
 else{shipRaf=0;shipLast=0}
}
function onShipMove(e){
 if(e.pointerType==='touch'||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return
 const host=e.currentTarget,r=host.getBoundingClientRect()
 const nx=Math.max(-1,Math.min(1,((e.clientX-r.left)/r.width-0.5)*2))
 const ny=Math.max(-1,Math.min(1,((e.clientY-r.top)/r.height-0.5)*2))
 shipTarget.x=nx*9;shipTarget.y=ny*6;shipTarget.rx=-ny*3;shipTarget.ry=nx*4
 if(!shipRaf){shipLast=0;shipRaf=requestAnimationFrame(stepShip)}
}
function onShipLeave(){
 shipTarget.x=0;shipTarget.y=0;shipTarget.rx=0;shipTarget.ry=0
 if(!shipRaf){shipLast=0;shipRaf=requestAnimationFrame(stepShip)}
}

// 鼠标滚轮阻尼平滑滚动（指数阻尼惯性缓动，智能避让弹窗/内部滚动/锚点键盘滚动）
let wheelTarget=0,wheelCurrent=0,wheelRaf=0,wheelLastTime=0,wheelActive=false
function maxPageScroll(){return Math.max(0,document.documentElement.scrollHeight-window.innerHeight)}
function stepWheel(now){
 const dt=wheelLastTime?Math.min(48,now-wheelLastTime):16
 wheelLastTime=now
 const ease=1-Math.exp(-dt/110)
 wheelCurrent+=(wheelTarget-wheelCurrent)*ease
 if(Math.abs(wheelTarget-wheelCurrent)<0.4){wheelCurrent=wheelTarget;window.scrollTo(0,wheelCurrent);wheelActive=false;wheelRaf=0;wheelLastTime=0;return}
 window.scrollTo(0,wheelCurrent)
 wheelRaf=requestAnimationFrame(stepWheel)
}
function isInInnerScroller(el){
 let node=el
 while(node&&node!==document.body&&node!==document.documentElement){
  if(node instanceof HTMLElement){
   const oy=getComputedStyle(node).overflowY
   if((oy==='auto'||oy==='scroll')&&node.scrollHeight>node.clientHeight+4)return true
  }
  node=node.parentElement
 }
 return false
}
function onWheelSmooth(e){
 if(e.ctrlKey)return
 if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return
 if(document.querySelector('dialog[open]')||lab.value)return
 if(isInInnerScroller(e.target))return
 e.preventDefault()
 let dy=e.deltaY
 if(e.deltaMode===1)dy*=32
 else if(e.deltaMode===2)dy*=window.innerHeight
 dy=Math.max(-600,Math.min(600,dy))
 if(!wheelActive){
  wheelActive=true
  wheelCurrent=window.scrollY
  wheelTarget=window.scrollY
  wheelLastTime=0
 }
 wheelTarget=Math.max(0,Math.min(maxPageScroll(),wheelTarget+dy*1.05))
 if(!wheelRaf)wheelRaf=requestAnimationFrame(stepWheel)
}
function onNativeScrollSync(){
 if(!wheelActive)return
 // 若外部（键盘、滚动条拖动、导航锚点平滑定位）大幅改变滚动位置，同步状态让位给原生行为
 if(Math.abs(window.scrollY-wheelCurrent)>40){
  if(wheelRaf)cancelAnimationFrame(wheelRaf)
  wheelRaf=0;wheelActive=false;wheelLastTime=0
  wheelCurrent=wheelTarget=window.scrollY
 }
}
onMounted(()=>{
 if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
  document.documentElement.style.scrollBehavior='auto'
  window.addEventListener('wheel',onWheelSmooth,{passive:false})
  window.addEventListener('scroll',onNativeScrollSync,{passive:true})
 }
})
onUnmounted(()=>{
 if(wheelRaf)cancelAnimationFrame(wheelRaf)
 window.removeEventListener('wheel',onWheelSmooth)
 window.removeEventListener('scroll',onNativeScrollSync)
})

// PC 端整页等比缩放（>=768px 按 1920 设计稿整体缩放，<768px 移动端保持原自适应不变）
const pcWrapRef=ref(null),pcStageRef=ref(null)
let pcRo=null,pcRaf=0
function applyPcScale(){
 const w=window.innerWidth
 const isPc=w>=768
 document.documentElement.classList.toggle('pc-scale-on',isPc)
 const narrowStyle=document.getElementById('narrow-responsive-css')
 if(narrowStyle)narrowStyle.disabled=isPc
 const stage=pcStageRef.value,wrap=pcWrapRef.value,header=document.querySelector('.v4-header')
 if(!isPc){
  if(stage){stage.style.transform='';stage.style.width=''}
  if(wrap){wrap.style.height='';wrap.style.overflow=''}
  if(header)header.style.transform=''
  return
 }
 const s=w/1920
 if(stage){stage.style.width='1920px';stage.style.transform=s===1?'none':`scale(${s})`}
 if(header){header.style.width='1920px';header.style.transform=s===1?'none':`scale(${s})`}
 if(wrap){
  wrap.style.height=Math.round(stage?stage.offsetHeight*s:0)+'px'
  wrap.style.overflow='hidden'
 }
}
onMounted(()=>{
 applyPcScale()
 window.addEventListener('resize',applyPcScale,{passive:true})
 if('ResizeObserver' in window&&pcStageRef.value){
  pcRo=new ResizeObserver(()=>{if(document.documentElement.classList.contains('pc-scale-on'))applyPcScale()})
  pcRo.observe(pcStageRef.value)
 }
 // 图片或字库加载完成后兜底重算一次高度
 document.fonts?.ready?.then(()=>applyPcScale())
})
onUnmounted(()=>{
 if(pcRo)pcRo.disconnect()
 window.removeEventListener('resize',applyPcScale)
})
</script>

<template>
<header v-show="!lab" class="v4-header" :class="{solid:solid||menu}">
 <a class="vh-logo" href="#s0" @click.prevent="goSection('s0')"><img :src="solid ? asset('@design/logo-dark-lg.png') : asset('@design/logo-white.png')" alt="浙江国际海运职业技术学院"></a>
 <nav class="vh-nav" :class="{show:menu}"><button v-for="(v,i) in nav" :key="v" :class="{on:active===i}" @click="goNav(i)">{{v}}</button></nav>
 <div class="vh-user" @click.stop="userMenu=!userMenu">
  <img class="vh-avatar" :src="asset('@design/avatar.jpg')" alt="用户头像">
  <div class="vh-utext"><span>张文杰</span><svg width="14" height="14" viewBox="0 0 14 14"><path d="M3 5.2h8L7 9.2z" :fill="solid ? 'rgba(38,71,116,0.6)' : 'rgba(255,255,255,0.6)'"/></svg></div>
  <div class="vh-drop" v-if="userMenu" @click.stop>
   <button @click="ask('')">我的智能问答记录</button>
   <button @click="open('数据口径与来源')">数据口径与来源说明</button>
  </div>
 </div>
 <button class="vh-menu-btn" @click="menu=!menu" aria-label="导航菜单"><Menu v-if="!menu"/><X v-else/></button>
</header>

<div ref="pcWrapRef" class="pc-scale-wrap"><div ref="pcStageRef" class="pc-scale-stage">
<main v-show="!lab" class="v4-main" @click="userMenu=false">
 <!-- M01 首屏 -->
 <section id="s0" class="v4-hero" :style="{backgroundImage:'url('+asset('@design/hero-bg.jpg')+')'}">
  <video ref="heroVideoRef" class="hero-bg-video" :src="asset('@design/hero-bg.mp4')" :poster="asset('@design/hero-bg.jpg')" autoplay muted loop playsinline webkit-playsinline preload="auto" aria-hidden="true"></video>
  <div class="hero-frost"></div>
  <div class="hero-inner">
   <div class="hero-left">
    <div class="hero-honor"><img class="hn-wl" :src="asset('@design/honor-wing-left.png')" alt=""><span>浙江省高水平专业群</span><img class="hn-wr" :src="asset('@design/honor-wing-right.png')" alt=""></div>
    <h1>航海技术专业群</h1>
    <div class="hero-sub">Zhejiang International Maritime College<br>MARITIME TECHNOLOGY CLUSTER</div>
    <div class="hero-hello">
     <div class="hero-botbox"><img :src="asset('@design/bot-3d.png')" alt="领航员小航"></div>
     <div class="hero-hellotxt"><strong>你好，我是小航</strong><strong>您的专业群智能助手</strong></div>
    </div>
    <form class="hero-ask" @submit.prevent="search(question)">
     <input v-model="question" :placeholder="prompts[type]" aria-label="提问或检索">
     <div class="ha-row">
      <div class="ha-tabs"><button type="button" v-for="(t,i) in ['智能问答','查课程','找岗位']" :key="t" :class="{picked:i===type}" @click="type=i"><component :is="[Sparkles,BookOpen,GraduationCap][i]" :size="16"/>{{t}}</button></div>
      <button class="ha-send" type="submit"><Send :size="17"/>{{type?'开始查找':'开始对话'}}</button>
     </div>
    </form>
   </div>
   <div class="hero-hints"><button v-for="(q,i) in hints" :key="q" :style="{backgroundImage:'url('+asset(['@design/hint-bg-1.png','@design/hint-bg-2.png','@design/hint-bg-3.png'][i])+')'}" @click="ask(q)">{{q}}</button><button class="hero-renew" style="background-color:rgba(12,75,136,0.72)" @click="round=(round+1)%3" aria-label="换一批问题"><RotateCw :size="16"/></button></div>
   <button class="hero-explore" @click="goSection('s1')"><span class="he-plus"><Plus :size="20"/></span><span class="he-txt">探索船舶剖面</span><ChevronRight :size="16" class="he-arr"/></button>
   <div class="hero-stats" ref="stats">
    <template v-for="(s,i) in labels" :key="s">
     <button class="hs-item" @click="open('数据口径与来源')">
      <div class="hs-main"><img class="hs-icon" :src="asset(['@design/stat-icon-1.png','@design/stat-icon-2.png','@design/stat-icon-3.png','@design/stat-icon-4.png'][i])" alt=""><div class="hs-col"><div class="hs-num"><strong>{{nums[i]}}</strong><span>{{units[i]}}</span></div><small>{{s}}</small></div></div>
      <span class="hs-circle"><ArrowUpRight :size="16"/></span>
     </button>
     <i v-if="i<3" class="hs-sep"></i>
    </template>
   </div>
  </div>
 </section>

 <!-- M02 专业群概况 -->
 <section id="s1" class="v4-sec ov-sec" :style="{backgroundImage:'url('+asset('@design/overview-bg-v7.jpg')+')'}">
  <div class="sec-inner">
   <div class="sec-head">
    <div class="sec-mark"><img class="sec-bi" :src="asset('@design/brand-icon.svg')" alt=""><div class="sec-en">CLUSTER OVERVIEW</div><h2>专业群概况</h2></div>
    <button class="sec-more" @click="open('专业群建设架构')"><Network :size="22" class="sm-lead"/>查看建设架构<ChevronRight :size="16"/></button>
   </div>
   <div class="ov-body">
    <div class="ov-row">
     <div class="ov-ship" @pointermove="onShipMove" @pointerleave="onShipLeave">
      <img class="ov-ship-img" :src="asset('@design/ship-cutaway-alpha.png')" alt="船舶教学剖面示意图">
      <div class="ov-marks" ref="ovMarksRef">
       <template v-for="(mk,k) in overviewMarkers" :key="mk.label">
        <i class="ov-dot" :class="{chosen:idx===k}" :style="{left:mk.dotX+'%',top:mk.dotY+'%'}"></i>
        <i v-if="k!==0" class="ov-line" :style="{left:mk.lineX+'%',top:mk.lineY+'%',height:mk.lineH+'%'}"></i>
        <img v-if="k===0" class="ov-bridge-line" :src="asset('@design/bridge-line.svg')" alt="" :style="{left:mk.lineX+'%',top:mk.lineY+'%',width:mk.lineW+'%',height:mk.lineH+'%'}">
        <button class="ov-pin-tag" :class="{chosen:idx===k}" :style="{left:(k===0?mk.x:mk.labelX)+'%',top:(k===0?mk.y:mk.labelY)+'%'}" @click="select(k)">{{mk.label}}</button>
       </template>
      </div>
     </div>
     <div class="ov-info">
      <div class="ov-cat"><component :is="m.icon" :size="24"/><div class="ov-cats"><span>{{m.place}}</span><i></i><span>{{m.role}}</span></div></div>
      <div class="ov-desc"><h3>{{m.name}}</h3><p>{{context[1]}}</p></div>
      <div class="ov-ind"><Anchor :size="17"/>{{context[2]}}</div>
      <div class="ov-act"><button class="ov-link" @click="goSection('s2')">了解专业建设<ArrowRight :size="18"/></button><div class="ov-arrows"><button @click="select(idx-1)" aria-label="上一专业"><ChevronLeft :size="20"/></button><button @click="select(idx+1)" aria-label="下一专业"><ChevronRight :size="20"/></button></div></div>
     </div>
    </div>
    <div class="ov-found"><b><Layers :size="26"/>共同支撑</b><span v-for="v in ['基础安全教育','船员职业素养','校企协同实训','岗位实习与双师指导']" :key="v"><i></i>{{v}}</span></div>
   </div>
  </div>
 </section>

 <!-- M03 专业建设 -->
 <section id="s2" class="v4-sec pb-sec">
  <div class="sec-inner">
   <div class="sec-head">
    <div class="sec-mark"><img class="sec-bi" :src="asset('@design/brand-icon.svg')" alt=""><div class="sec-en">program</div><h2>专业建设</h2></div>
    <div class="pb-tabs"><button v-for="(p,i) in majors" :key="p.name" :class="{on:idx===i}" @click="select(i)">{{p.name}}专业</button></div>
   </div>
   <div class="pb-box">
    <div class="pb-left">
     <div class="pb-overview">
      <div class="pb-head"><img class="pb-cover" :src="asset(pbCovers[idx])" alt=""><div class="pb-htxt"><div class="pb-title-line"><h3>{{m.name}}专业</h3><span class="pb-code">{{String(m.code).startsWith('#')?m.code:'# '+m.code}}</span></div><div class="pb-tags"><span v-for="t in pbTags" :key="t">{{t}}</span></div></div><button type="button" class="pb-more-btn" @click="open('专业群建设架构')">查看更多<ChevronRight :size="12"/></button></div>
      <p class="pb-intro">{{introText}}</p>
      <div class="pb-metrics">
       <div class="pb-metric" v-for="([label,icon,value,unit]) in programMetrics" :key="label"><div class="pm-lbl"><component :is="icon" :size="18"/><small>{{label}}</small></div><div class="pm-val"><strong>{{value}}</strong><em>{{unit}}</em></div></div>
      </div>
     </div>
     <div class="pb-practice"><span>实践教学占比</span><div class="pb-bar"><i :style="{width:ratio+'%'}"></i></div><b>{{ratio}}%</b></div>
     <div class="pb-bottom">
      <div class="pb-ptabs"><button v-for="(v,i) in ['培养目标','师资团队','荣誉与沿革']" :key="v" :class="{on:tab===i}" @click="tab=i">{{v}}</button></div>
      <div class="pb-pcontent">
       <template v-if="tab===0"><p class="pb-goal">{{profile.goal}}</p><div class="pb-feats"><span v-for="v in profile.features" :key="v"><Check :size="15"/>{{v}}</span></div></template>
       <template v-else-if="tab===1"><div class="pb-people"><div v-for="[name,title,url] in profile.people" :key="name"><b>{{name}}</b><small>{{title}}</small><a v-if="url" :href="url" target="_blank">报道 ↗</a></div></div><p class="pb-goal">{{m.teacher}}</p></template>
       <template v-else><div class="pb-award"><Award :size="18"/>{{m.award}}</div><div class="pb-events"><div v-for="[year,about,url] in profile.events" :key="about"><b>{{year}}</b><a v-if="url" :href="url" target="_blank">{{about}} ↗</a><span v-else>{{about}}</span></div></div></template>
      </div>
     </div>
    </div>
    <div class="pb-right">
     <div class="pb-fig"><img :src="currentPortalSrc" alt="专业入口预览图"></div>
     <div class="pb-links4">
      <a class="pb-lk" :class="{hovering:portalHover===0}" :href="m.url" target="_blank" @mouseenter="portalHover=0" @mouseleave="portalHover=-1"><img :src="asset(portalThumbs[0])" alt=""><div class="pb-lkt"><span>专业门户</span><ChevronRight :size="16"/></div></a>
      <button class="pb-lk" type="button" :class="{hovering:portalHover===1}" @mouseenter="portalHover=1" @mouseleave="portalHover=-1" @click="goSection('sEmbed')"><img :src="asset(portalThumbs[1])" alt=""><div class="pb-lkt"><span>专业图谱</span><ChevronRight :size="16"/></div></button>
      <button class="pb-lk" type="button" :class="{hovering:portalHover===2}" @mouseenter="portalHover=2" @mouseleave="portalHover=-1" @click="goSection('sCourseGraph')"><img :src="asset(portalThumbs[2])" alt=""><div class="pb-lkt"><span>知识图谱</span><ChevronRight :size="16"/></div></button>
      <button class="pb-lk" type="button" :class="{hovering:portalHover===3}" @mouseenter="portalHover=3" @mouseleave="portalHover=-1" @click="goSection('s4')"><img :src="asset(portalThumbs[3])" alt=""><div class="pb-lkt"><span>岗位图谱</span><ChevronRight :size="16"/></div></button>
     </div>
    </div>
   </div>
  </div>
 </section>

 <!-- M05 课程体系 -->
 <section id="s3" class="v4-sec cs-sec">
  <div class="sec-inner">
   <div class="sec-head">
    <div class="sec-mark"><img class="sec-bi" :src="asset('@design/brand-icon.svg')" alt=""><div class="sec-en">CLUSTER OVERVIEW</div><h2>课程体系</h2></div>
    <button class="sec-more" @click="open('全部课程库')">查看更多<ChevronRight :size="16"/></button>
   </div>
   <div class="cs-grid">
    <article class="cs-card" v-for="item in featuredCourses" :key="item.course.id" @click="showCourse(item.course)">
     <div class="cs-cover" :style="{height:(item.coverH||172)+'px'}"><img :src="asset(item.cover)" :alt="item.course.title"></div>
     <div class="cs-body">
      <div class="cs-top"><img class="cs-logo" :src="asset('@design/logo-dark.png')" alt="浙江国际海运职业技术学院"><span class="cs-badge" :class="item.tone">{{item.badge}}</span></div>
      <div class="cs-info"><h3>{{item.course.title}}</h3><p>{{courseIntro(item.course)}}</p></div>
      <div class="cs-tags"><span>所属学期：{{item.term}}</span><span>{{courseHours(item.course)}}学时</span><span>{{courseCredits(item.course)}}学分</span></div>
     </div>
    </article>
   </div>
  </div>
 </section>

 <!-- M06 岗位学习路径（右侧能力与课程并列展示） -->
 <section id="s4" class="v4-sec cp-sec cp2-sec">
  <div class="sec-inner">
   <div class="sec-head">
    <div class="sec-mark"><img class="sec-bi" :src="asset('@design/brand-icon.svg')" alt=""><div class="sec-en">CAREER ROUTES</div><h2>岗位学习路径</h2></div>
    <button class="sec-more" @click="open('岗位路径总览')">查看更多<ChevronRight :size="16"/></button>
   </div>
   <div class="cp2-box">
    <aside class="cp-nav cp2-nav">
     <b class="cp-nav-title">选择岗位</b>
     <div class="cp-group" v-for="(p,i) in majors" :key="p.name">
      <small><component :is="p.icon" :size="15"/>{{p.name}}</small>
      <div class="cp-opts"><button v-for="j in jobs.filter(j=>j.major===i)" :key="j.title" :class="{on:j.title===job.title}" @click="chooseJob(j)">{{j.title}}<ChevronRight :size="14"/></button></div>
     </div>
    </aside>
    <div class="cp2-main">
     <div class="cp2-head">
      <div class="cp-title-row cp2-trow">
       <div class="cp-tinfo"><h3>{{job.title}}</h3><p>{{job.summary}}</p></div>
       <button class="cp-plan-btn" @click="showPlan(job.major)">查看培养方案<ArrowUpRight :size="18"/></button>
      </div>
      <div class="cp2-chart" :style="{backgroundImage:'url('+asset('@design/route-map-v5.png')+')'}">
       <img class="route-line-img" :src="asset('@design/route-line.svg')" alt="" aria-hidden="true">
       <button v-for="(s,i) in job.stages.slice(0,4)" :key="i" class="cp2-station" :style="{left:stationBoxes[i].left+'px',top:stationBoxes[i].top+'px'}" :class="{on:mapStage===i}" @click="mapStage=i"><img class="pin-pic" :src="asset(pinImgs[i])" alt=""><span class="st-tag" :style="{left:stationBoxes[i].tx+'px',top:stationBoxes[i].ty+'px'}">{{s.name}}</span></button>
      </div>
     </div>
     <div class="cp2-detail">
      <div class="cp2-dtitle"><i>{{mapStage+1}}</i><h4>第{{mapStage+1}}站 {{jobStage.name}}</h4></div>
      <div class="cp2-cols">
       <div class="cp2-col-skill">
        <b class="cp2-ct">所需具备能力</b>
        <div class="cp2-skillbox">
         <p class="cp2-sline"><Compass :size="16" class="ic1"/><span>{{jobStage.skill}}</span></p>
         <p class="cp2-sline"><Anchor :size="16" class="ic2"/><span>{{jobStage.task}}</span></p>
        </div>
       </div>
       <div class="cp2-col-course">
        <b class="cp2-ct">进入关联课程</b>
        <div class="cp2-cgrid"><button class="cp2-citem" v-for="c in stageCourseList" :key="c.id" @click="showCourse(c)"><img :src="asset(c.cover)" alt=""><span class="cp2-cinfo"><b>{{c.title}}</b><small>{{courseHours(c)}} 学时 · 课程导读</small></span><ArrowRight :size="20" class="arr"/></button></div>
       </div>
      </div>
     </div>
    </div>
   </div>
  </div>
 </section>

 <!-- M07 虚拟仿真实训基地（左右结构） -->
 <section id="s5" class="v4-sec vb2-sec">
  <i class="vb2-bgpic" :style="{backgroundImage:'url('+asset('@design/lab-bg-clean.png')+')'}"></i>
  <div class="vb2-mask"></div>
  <div class="sec-inner vb2-inner">
   <div class="sec-head">
    <div class="sec-mark"><img class="sec-bi" :src="asset('@design/brand-icon-light.svg')" alt=""><div class="sec-en light">CLUSTER OVERVIEW</div><h2 class="light">虚拟仿真实训基地</h2></div>
    <a class="sec-more dark" :href="sim" target="_blank">查看更多<ChevronRight :size="16"/></a>
   </div>
   <div class="vb2-body">
    <div class="vb2-intro" role="button" tabindex="0" aria-label="航海技术专业实训基地，点击查看详情" @click="open('实训基地详情')" @keyup.enter="open('实训基地详情')" :style="{backgroundImage:'url('+asset('@design/lab-intro-card-full.png')+')'}">
     <div class="vb2-itop" style="visibility:hidden" aria-hidden="true">
      <div class="vb2-ihead"><h3>航海技术专业实训基地</h3><ChevronRight :size="20"/></div>
      <p class="vb2-ip">{{labIntroText}}</p>
     </div>
     <div class="vb2-istats" style="visibility:hidden" aria-hidden="true"><div><strong>2</strong><span>建设平台</span></div><div><strong>5</strong><span>规划中心</span></div><div><strong>17</strong><span>核心课程覆盖</span></div></div>
    </div>
    <div class="vb2-right">
     <div class="vb2-detail">
      <div class="vb2-dhead"><img class="vb2-star" :src="asset('@design/lab-star-icon.png')" alt=""><h3>{{labDetail.area}} · {{labDetail.title}}</h3><a class="vb2-go" :href="experimentUrlFor(labDetail)" :target="hasExt(labDetail)?'_blank':undefined"><span>前往探索</span><ChevronRight :size="16"/></a></div>
      <div class="vb2-fields">
       <div class="vb2-frow"><Calendar :size="24"/><span class="lbl">开展时间：</span><span class="val">大二下学期 ～ 大三上学期（通常持续 2-3 周）</span></div>
       <div class="vb2-frow"><Monitor :size="24"/><span class="lbl">依托场地：</span><span class="val">国家级职业教育现代航运虚拟仿真实训基地</span></div>
       <div class="vb2-core"><ScrollText :size="24"/><span class="lbl">核心内容：</span><div class="vb2-core-r"><p :class="{clamp:!labExpand}">{{labCoreText}}</p><button type="button" @click="labExpand=!labExpand"><span>{{labExpand?'收起内容':'展开更多'}}</span><ChevronsDown :size="16" :class="{up:labExpand}"/></button></div></div>
      </div>
     </div>
     <div class="vb2-tabs"><button v-for="(item,i) in labs" :key="item.id" class="vb2-tab" :class="{on:labIdx===i}" @click="labIdx=i;labExpand=false"><span class="l1">{{item.area}}</span><span class="l2">{{item.title}}</span></button></div>
    </div>
   </div>
  </div>
 </section>

 <!-- 4 个独立的内嵌图谱/地图模块（标题使用对应正确名称） -->
 <template v-for="sec in embedSections" :key="sec.id">
  <section :id="sec.id" class="v4-sec em-sec">
   <div class="sec-inner">
    <div class="sec-head">
     <div class="sec-mark"><img class="sec-bi" :src="asset('@design/brand-icon.svg')" alt=""><div class="sec-en">{{sec.en}}</div><h2>{{sec.title}}</h2></div>
     <a class="sec-more" :href="sec.src" target="_blank" rel="noopener">查看更多<ChevronRight :size="16"/></a>
    </div>
    <div class="em-box">
     <img v-if="sec.image" class="em-demo-img" :src="sec.image" alt="">
     <iframe v-else :src="sec.src" :title="sec.title" class="em-single-iframe" loading="lazy" sandbox="allow-scripts allow-same-origin allow-forms allow-popups"></iframe>
    </div>
   </div>
  </section>
 </template>


 <!-- M09 AI资源中心 -->
 <section id="sAi" class="v4-sec ai-sec">
  <div class="sec-inner">
   <div class="sec-head">
    <div class="sec-mark"><img class="sec-bi" :src="asset('@design/brand-icon.svg')" alt=""><div class="sec-en">CLUSTER OVERVIEW</div><h2>AI资源中心</h2></div>
    <button class="sec-more" @click="ask('')">查看更多<ChevronRight :size="16"/></button>
   </div>
   <div class="ai-grid">
    <article class="ai-card" v-for="(a,i) in aiAgents" :key="i" @click="ask(a.question)">
     <div class="ai-head"><div class="ai-ico"><img :src="asset(a.icon)" alt=""></div><div class="ai-htext"><h3>{{a.title}}</h3><small>浙江国际海运职业技术学院</small></div></div>
     <p class="ai-desc"><template v-for="([txt,hl],j) in a.parts" :key="j"><span :class="{hl}">{{txt}}</span></template></p>
    </article>
   </div>
  </div>
 </section>
</main>

<!-- M10 底部 -->
<footer class="v4-footer" v-show="!lab">
 <i class="ft-bgpic" :style="{backgroundImage:'url('+asset('@design/footer-bg-baked.jpg')+')'}"></i>
 <div class="ft-canvas">
  <div class="ft-top">
   <img class="ft-logo" :src="asset('@design/logo-white.png')" alt="浙江国际海运职业技术学院">
   <div class="ft-contact">
    <div><MapPin :size="16"/><span>地址：浙江省舟山市临城新区海天大道268号　</span></div>
    <div><Phone :size="16"/><span>邮箱：zimc@zimc.cn</span><span class="ft-gap">（邮编316021）</span></div>
   </div>
   <div class="ft-plats">
    <div class="ft-prow">
     <div class="ft-plat" tabindex="0"><div class="ft-pli"><img :src="asset('@design/plat-1.svg')" alt=""></div><span>管理后台</span><div class="ft-qrpop"><img :src="asset('@design/qr-admin.png')" alt="管理后台二维码"></div></div>
     <a class="ft-plat" href="https://www.smartedu.cn/" target="_blank"><div class="ft-pli"><img :src="asset('@design/plat-2.svg')" alt=""></div><span>国家智慧教育平台</span><div class="ft-qrpop"><img :src="asset('@design/qr-smart.png')" alt="国家智慧教育平台二维码"></div></a>
    </div>
    <div class="ft-prow">
     <div class="ft-plat" tabindex="0"><div class="ft-pli"><img :src="asset('@design/plat-3.svg')" alt=""></div><span>智慧教务</span><div class="ft-qrpop"><img :src="asset('@design/qr-edu.png')" alt="智慧教务二维码"></div></div>
     <div class="ft-plat" tabindex="0"><div class="ft-pli"><img :src="asset('@design/plat-4.svg')" alt=""></div><span>微信公众号</span><div class="ft-qrpop"><img :src="asset('@design/qr-edu.png')" alt="微信公众号二维码"></div></div>
    </div>
   </div>
   <div class="ft-qrs">
    <div class="ft-qr"><img :src="asset('@design/qr-inst.png')" alt="学校二维码"><span class="w166">浙江国际海运职业技术学院</span></div>
    <div class="ft-qr"><img :src="asset('@design/qr-wechat.png')" alt="微信公众号二维码"><span>微信公众号</span></div>
   </div>
  </div>
  <div class="ft-copy"><div class="ft-reg"><img :src="asset('@design/beian-icon.png')" alt=""><span>浙ICP备06019498号-1&nbsp;&nbsp;&nbsp;&nbsp;浙公网安备 33090002000177号</span></div><span>Copyright © 2026 All Reserved 版权所有 浙江国际海运职业技术学院</span></div>
 </div>
</footer>

<button v-if="!lab" class="v4-float" @click="ask('')" aria-label="小航助手"><img :src="asset('@design/bot-3d.png')" alt="小航"></button>

<!-- 实训独立练习页（保留原有完整逻辑） -->
</div></div>

<main v-if="lab" class="labPage"><div class="wrap">
 <a href="#s5" class="backLab"><ChevronLeft :size="18"/>返回实训基地</a>
 <div class="labHeading"><div><small>{{lab.area}}　/　网页操作演示</small><h1 id="labTitle" tabindex="-1">{{lab.title}}</h1><p>{{lab.objective}}</p></div><a :href="lab.source" target="_blank" class="plain">{{lab.sourceLabel}}<ArrowUpRight/></a></div>
 <article class="labWorkbench">
  <div class="labDisplay"><img :src="asset(lab.cover)" :alt="lab.title"><div><h3>训练记录</h3><div class="labReadouts"><button v-for="([name,value],i) in lab.readouts" :key="name" :class="{selected:evidence===i}" :aria-pressed="evidence===i" @click="evidence=i"><span>{{name}}</span><b>{{value}}</b><ChevronRight :size="14"/></button></div><p class="evidence" aria-live="polite">{{evidence===-1 ? '选择一条记录查看详情' : lab.evidence[evidence]}}</p></div></div>
  <div class="labExercise" v-if="!labFinished"><div class="labProgress"><span v-for="(step,i) in lab.stages" :key="step[0]" :class="{current:i===labStep,done:i<labStep}">{{step[0]}}</span></div><h3>{{labStage[1]}}</h3>
   <button v-for="(answer,i) in labStage[2]" :key="answer" class="labAnswer" :class="{correct:labChoice!==null&&i===labStage[3],wrong:labChoice===i&&i!==labStage[3]}" :disabled="labChoice!==null" @click="submitLab(i)">{{answer}}</button>
   <div class="labFeedback" v-if="labChoice!==null" aria-live="polite"><b>{{labChoice===labStage[3]?'判断正确':'再核对训练记录'}}</b><p>{{labStage[4]}}</p><button class="blue" @click="nextLabStep">{{labStep===lab.stages.length-1?'查看结果':'下一步'}}<ArrowRight :size="16"/></button></div>
  </div>
  <div class="labExercise" v-else><h3>练习完成 · {{labScore}} / {{lab.stages.length}}</h3><p>可以查看关联课程，继续学习这一场景所需的知识。</p><div class="labFinish"><button class="blue" @click="labCourse">查看关联课程<ArrowRight :size="16"/></button><button class="plain" @click="resetLab">再练一次</button><button class="plain" @click="exitLab">返回实训基地</button></div></div>
 </article></div></main>

<!-- 弹窗 -->
<dialog ref="dialog" @click.self="dialog.close()" :class="{wide:mode.includes('架构')||mode==='课程导读'||mode.endsWith('预览')||mode==='全部课程库'||mode==='岗位路径总览'||mode==='知识图谱大图预览'}"><div class="inside"><div class="top"><b>{{mode}}</b><button aria-label="关闭" @click="dialog.close()"><X/></button></div>
 <div class="courseReader" v-if="mode==='课程导读'">
  <div class="readerTop"><img :src="asset(selectedCourse.cover)" alt=""><div><small>{{majors[selectedCourse.major].name}}　/　{{selectedCourse.kind}}</small><h3>{{selectedCourse.title}}</h3><p>{{selectedCourse.summary}}</p><p v-if="selectedCourse.hours">{{selectedCourse.hours}} 学时 · {{selectedCourse.credits}} 学分 · {{selectedCourse.practice}} 实践学时</p><a v-if="selectedCourse.url" class="blue" :href="selectedCourse.url" target="_blank">进入超星课程<ArrowUpRight/></a><a v-else-if="selectedCourse.major===3" :href="cruiseLibrary" target="_blank">浏览专业教学资源库<ArrowUpRight/></a><small v-else>课程门户待接入 · 以下为培养方案导读</small></div></div>
  <div class="readerLesson"><h4>学习目标</h4><ul><li v-for="v in selectedCourse.units" :key="v">{{v}}</li></ul><button class="plain" @click="exercise=!exercise">{{exercise?'收起练习':'查看情境练习'}}<ChevronsDown/></button><p v-if="exercise">{{selectedCourse.task}}</p></div>
 </div>
 <div v-else-if="mode==='全部课程库'" class="courseLibDialog">
  <div class="courseToolbar"><div class="filters"><button v-for="v in ['全部课程','专业核心','专业基础','公开拓展','已接入门户']" :key="v" :class="{chosen:category===v}" @click="category=v;page=0">{{v}}</button></div>
  <label class="courseSearch"><input v-model="query" @input="page=0" placeholder="搜索课程" aria-label="搜索课程"><button v-if="query" @click="query='';page=0" aria-label="清空搜索"><X :size="14"/></button></label></div>
  <div class="courseGrid" v-if="visibleCourses.length">
   <article class="courseCard" v-for="c in visibleCourses" :key="c.id"><div class="courseCover"><img :src="asset(c.cover)" :alt="c.title"><span>{{c.url?'超星课程':c.kind}}</span></div>
    <div class="courseBody"><small>{{majors[c.major].name}}</small><h3>{{c.title}}</h3><div class="courseAction"><button @click="showCourse(c)">课程导读<ArrowRight/></button><a v-if="c.url" :href="c.url" target="_blank">超星门户<ArrowUpRight/></a></div></div>
   </article>
  </div>
  <p v-else class="empty">没有找到匹配课程</p>
  <div class="pager" v-if="pages>1"><button @click="page--" :disabled="!page">‹</button><button v-for="i in pages" :key="i" @click="page=i-1" :class="{chosen:page===i-1}">{{i}}</button><button @click="page++" :disabled="page===pages-1">›</button></div>
 </div>
 <img v-else-if="mode==='知识图谱大图预览'" :src="asset('@design/kg-main.png')" style="width:100%;display:block" alt="知识图谱大图">
 <div v-else-if="mode==='实训基地详情'" style="display:flex;flex-direction:column;gap:22px;padding:4px 2px">
  <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:16px">
   <div style="background:#f0f6fc;border-radius:14px;padding:20px;text-align:center"><b style="font:700 32px/1.2 var(--font-ddin);color:#0075fa;display:block">2</b><span style="font:500 15px/1.6 var(--font-aph);color:#375e99">建设平台</span></div>
   <div style="background:#f0f6fc;border-radius:14px;padding:20px;text-align:center"><b style="font:700 32px/1.2 var(--font-ddin);color:#0075fa;display:block">5</b><span style="font:500 15px/1.6 var(--font-aph);color:#375e99">规划中心</span></div>
   <div style="background:#f0f6fc;border-radius:14px;padding:20px;text-align:center"><b style="font:700 32px/1.2 var(--font-ddin);color:#0075fa;display:block">17</b><span style="font:500 15px/1.6 var(--font-aph);color:#375e99">核心课程覆盖</span></div>
  </div>
  <p style="margin:0;font:400 16px/28px var(--font-aph);color:#375e99">{{labIntroPlain}}</p>
  <p style="margin:0;font:400 16px/28px var(--font-aph);color:#375e99">基地围绕航海技术、轮机工程技术、船舶电子电气技术、国际邮轮乘务管理等专业方向，建设虚拟仿真与实船情境相结合的实训平台，支撑航海训练、轮机训练、船舶电子电气训练与邮轮服务训练四大类虚拟仿真实践项目开展。</p>
  <div style="display:flex;flex-wrap:wrap;gap:12px;padding-top:4px"><a :href="baseReport" target="_blank" rel="noopener" style="display:inline-flex;align-items:center;gap:6px;padding:10px 20px;border-radius:24px;background:#0075fa;color:#fff;font:500 15px var(--font-aph);text-decoration:none">查看学校官方建设报道<ArrowUpRight :size="16"/></a></div>
 </div>
 <div v-else-if="mode==='岗位路径总览'" class="jobsOverview">
  <div v-for="(p,i) in majors" :key="p.name" class="jo-group"><h4>{{p.name}}</h4><div class="jo-grid"><button v-for="j in jobs.filter(j=>j.major===i)" :key="j.title" @click="openJobFromList(j)"><b>{{j.title}}</b><small>{{j.summary}}</small></button></div></div>
 </div>
 <div v-else-if="mode==='培养方案摘要'" class="planDialog"><h3>{{m.name}}</h3><small>{{m.year}}</small><p>{{profile.goal}}</p><table><thead><tr><th>培养阶段</th><th>学分</th><th>总学时</th><th>实践学时</th></tr></thead><tbody><tr v-for="row in profile.metrics" :key="row[0]"><td v-for="v in row" :key="v">{{v}}</td></tr></tbody></table><p>方案执笔人 · {{m.writer}}</p></div>
 <div class="architecture" v-else-if="mode==='专业群建设架构'">
  <h3>面向现代航运与海洋旅游的技术技能人才</h3>
  <div class="achieve"><span v-for="v in ['船舶安全航行','动力稳定运行','智能设备运维','邮轮服务管理']" :key="v">{{v}}</span></div>
  <ArrowUp/><div class="four"><button v-for="(p,i) in majors" :key="p.name" @click="select(i);dialog.close();goSection('s2')"><component :is="p.icon"/><b>{{p.name}}</b>{{p.job}}</button></div>
  <ArrowUp/><div class="achieve"><span v-for="v in ['驾驶与值班','动力与推进','供电与通信','接待与服务']" :key="v">{{v}}</span></div>
  <p>共享基础 · 安全教育、职业素养、校企实训与双师指导</p><b>产业需求　舟山港航服务 / 远洋运输 / 船舶装备 / 国际邮轮</b>
 </div>
 <template v-else-if="mode==='数据口径与来源'">
  <p>按本次提供的四份培养方案与课程架构图组群。航海技术、轮机工程技术、国际邮轮乘务管理为 2025 级，船舶电子电气技术为 2026 级。</p><p>17 门为学校 2024 年报道中的虚拟仿真覆盖数。页面图谱与实训情境为培养方案导读演示。</p><p><a v-for="p in majors" :key="p.name" :href="p.url" target="_blank" style="margin-right:12px;color:#0064ec">{{p.name}} ↗</a></p>
 </template>
 <template v-else><small>本地资料问答演示 · 根据关键词匹配培养方案和校方资料</small><div ref="chatbox" class="messages"><p>你好！想从哪个专业或岗位开始了解？</p><template v-for="(c,i) in chats" :key="i"><div class="mine">{{c.q}}</div><p>{{c.a}}<br><button class="link" @click="followChat(c)">前往相关板块查看 →</button></p></template></div><div class="quick"><button v-for="q in hints" :key="q" @click="ask(q)">{{q}}</button></div><form class="ask reply" @submit.prevent="ask(question)"><input ref="askInput" v-model="question" placeholder="输入你的问题"><button class="send" aria-label="提交"><Send :size="18"/></button></form></template>
</div></dialog>
</template>
