<script setup>
import {ref,computed,onMounted,nextTick} from 'vue'
import {ArrowUpRight,ArrowRight,ArrowUp,ChevronRight,ChevronLeft,ChevronsDown,Sparkles,Menu,X,Plus,Anchor,Layers,Send,BookOpen,Compass,Network,RotateCw,Clock3,GraduationCap,Award,Check,MapPin,Phone,Calendar,Monitor,ScrollText,Info,Expand} from 'lucide-vue-next'
import {majors,sim} from './data'
import {courses,profiles,jobs,cruiseLibrary} from './content'
import {labs,baseReport} from './labs'
import {experimentUrls,embedPages,embedImage} from './embed'
import {useRollNumber} from './useRollNumber'
import {featuredCourses,courseIntro,courseHours,courseCredits,aiAgents,hotTags,overviewMarkers,routePositions} from './home-v4'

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
 if(curId==='sKg'||curId==='sAi'){active.value=6;return}
 const i=navTargets.indexOf(curId)
 if(i>=0)active.value=i
}
onMounted(()=>{spy();window.addEventListener('scroll',()=>{if(!ticking){ticking=true;requestAnimationFrame(spy)}},{passive:true})})

function goSection(id){menu.value=false;userMenu.value=false;nextTick(()=>document.getElementById(id)?.scrollIntoView({behavior:'smooth'}))}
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

const kgLayers=[
 {title:'能力模型',sub:'能力：5',color:'#496cf5',tx:343.7,ty:28.1,lx:255.7,ly:38},
 {title:'问题模型',sub:'问题：60',color:'#925cff',tx:323.7,ty:85.1,lx:235.7,ly:94},
 {title:'知识模型',sub:'知识点：124',color:'#00cccc',tx:303.7,ty:142.1,lx:215.7,ly:150},
 {title:'AI知识库',sub:'资源总数：953',color:'#32b1fa',tx:283.7,ty:199.1,lx:195.7,ly:206}
]
function tagStyle(t){return {left:(t.x-20)+'px',top:(t.y-73)+'px',width:t.w+'px',height:t.h+'px',opacity:t.op??1,padding:'0 '+t.px+'px',gap:t.gap+'px'}}

const embedTab=ref(0),visitedEmbeds=ref([0])
const currentEmbed=computed(()=>embedPages[embedTab.value]||null)
function chooseEmbed(i){if(!visitedEmbeds.value.includes(i))visitedEmbeds.value=[...visitedEmbeds.value,i];embedTab.value=i}
const labIdx=ref(0),labExpand=ref(false)
const labDetail=computed(()=>labs[labIdx.value])
const labSummaries=[
 '依托国家级现代航运虚拟仿真实训基地，本实训面向航海技术专业航线设计与值班复核场景。学生基于电子海图模拟系统，比对计划航线与船舶实际回放轨迹，定位航段偏离并标记异常信息。通过航点核对、异常标记与复盘结论三步递进任务，训练严谨的数据比对意识与航行记录规范，坚持先取证再判断，为电子海图显示与信息系统等后续课程学习打下坚实基础。',
 '依托国家级现代航运虚拟仿真实训基地，本实训面向轮机工程技术专业机舱值班与设备巡检场景。学生阅读模拟机舱连续三次巡检记录，观察冷却读数等关键参数的变化趋势，保留时间序列与指标信息，完成跨班次交接复核。通过读趋势、选记录、交接复核三步任务，训练机舱数据解读与规范交接能力，为船舶柴油机与轮机维护等核心课程学习建立直观认知。',
 '依托国家级现代航运虚拟仿真实训基地，本实训面向船舶电子电气技术专业通信导航运维场景。学生综合面板供电指示、终端本地自检与链路状态回放记录，逐条梳理告警线索并对照时间戳定位异常时段，编写客观准确的告警摘要。通过识别线索、对照记录与摘要编写训练，掌握由表及里、证据驱动的故障排查方法，提升通信导航设备运维能力。',
 '依托国家级现代航运虚拟仿真实训基地，本实训面向国际邮轮乘务管理专业前厅接待与客舱协调场景。学生在模拟旅客登轮情境中核对证件与订单信息，协调特殊房型、换舱需求与特殊餐食安排，完成前厅与客舱部门之间的服务交接。通过情境判断与沟通任务，训练跨部门协同、跨文化沟通与服务规范意识，为邮轮前厅服务与管理课程学习做好铺垫。'
]
const labCoreText=computed(()=>labSummaries[labIdx.value])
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
</script>

<template>
<header v-show="!lab" class="v4-header" :class="{solid:solid||menu}">
 <i class="vh-topline"></i>
 <a class="vh-logo" href="#s0" @click.prevent="goSection('s0')"><img :src="asset('@design/logo-white.png')" alt="浙江国际海运职业技术学院"></a>
 <nav class="vh-nav" :class="{show:menu}"><button v-for="(v,i) in nav" :key="v" :class="{on:active===i}" @click="goNav(i)">{{v}}</button></nav>
 <div class="vh-user" @click.stop="userMenu=!userMenu">
  <img class="vh-avatar" :src="asset('@design/avatar.jpg')" alt="用户头像">
  <div class="vh-utext"><span>张文杰</span><svg width="14" height="14" viewBox="0 0 14 14"><path d="M3 5.2h8L7 9.2z" fill="rgba(255,255,255,0.6)"/></svg></div>
  <div class="vh-drop" v-if="userMenu" @click.stop>
   <button @click="ask('')">我的智能问答记录</button>
   <button @click="open('数据口径与来源')">数据口径与来源说明</button>
  </div>
 </div>
 <button class="vh-menu-btn" @click="menu=!menu" aria-label="导航菜单"><Menu v-if="!menu"/><X v-else/></button>
</header>

<main v-show="!lab" class="v4-main" @click="userMenu=false">
 <!-- M01 首屏 -->
 <section id="s0" class="v4-hero" :style="{backgroundImage:'url('+asset('@design/hero-bg.jpg')+')'}">
  <div class="hero-frost"></div>
  <div class="hero-inner">
   <div class="hero-left">
    <div class="hero-honor"><i></i><span>浙江省高水平专业群</span><i></i></div>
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
 <section id="s1" class="v4-sec ov-sec" :style="{backgroundImage:'url('+asset('@design/overview-bg.jpg')+')'}">
  <div class="sec-inner">
   <div class="sec-head">
    <div class="sec-mark"><img class="sec-bi" :src="asset('@design/brand-icon.svg')" alt=""><div class="sec-en">CLUSTER OVERVIEW</div><h2>专业群概况</h2></div>
    <button class="sec-more" @click="open('专业群建设架构')"><Network :size="22" class="sm-lead"/>查看建设架构<ChevronRight :size="16"/></button>
   </div>
   <div class="ov-body">
    <div class="ov-row">
     <div class="ov-ship">
      <img class="ov-ship-img" :src="asset('@design/ship-cutaway.png')" alt="船舶教学剖面示意图">
      <template v-for="(mk,k) in overviewMarkers" :key="mk.label">
       <i class="ov-dot" :class="{chosen:idx===k}" :style="{left:mk.dotX+'%',top:mk.dotY+'%'}"></i>
       <i v-if="k!==0" class="ov-line" :style="{left:mk.lineX+'%',top:mk.lineY+'%',height:mk.lineH+'%'}"></i>
       <img v-if="k===0" class="ov-bridge-line" :src="asset('@design/bridge-line.svg')" alt="" :style="{left:mk.lineX+'%',top:mk.lineY+'%',width:mk.lineW+'%',height:mk.lineH+'%'}">
       <button class="ov-pin-tag" :class="{chosen:idx===k}" :style="{left:(k===0?mk.x:mk.labelX)+'%',top:(k===0?mk.y:mk.labelY)+'%'}" @click="select(k)">{{mk.label}}</button>
      </template>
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
      <div class="pb-head"><img class="pb-sicon" :src="asset('@design/ship-wheel-box.png')" alt=""><div class="pb-htxt"><h3>{{m.name}}专业</h3><small>{{m.code}}　/　{{m.year}}</small></div></div>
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
     <div class="pb-fig"><img :src="asset(m.pic)" :alt="m.caption"></div>
     <div class="pb-links4">
      <a class="pb-lk" :href="m.url" target="_blank"><img :src="asset(m.pic)" alt=""><div class="pb-lkt"><span>专业门户</span><ChevronRight :size="16"/></div></a>
      <button class="pb-lk" @click="goSection('sEmbed')"><img :src="asset('@design/thumb-program.png')" alt=""><div class="pb-lkt"><span>专业图谱</span><ChevronRight :size="16"/></div></button>
      <button class="pb-lk" @click="goSection('sKg')"><img :src="asset('@design/thumb-knowledge.png')" alt=""><div class="pb-lkt"><span>知识图谱</span><ChevronRight :size="16"/></div></button>
      <button class="pb-lk" @click="goSection('s4')"><img :src="asset('@design/thumb-job.png')" alt=""><div class="pb-lkt"><span>岗位图谱</span><ChevronRight :size="16"/></div></button>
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

 <!-- M06 岗位学习路径 -->
 <section id="s4" class="v4-sec cp-sec">
  <div class="sec-inner">
   <div class="sec-head">
    <div class="sec-mark"><img class="sec-bi" :src="asset('@design/brand-icon.svg')" alt=""><div class="sec-en">CAREER ROUTES</div><h2>岗位学习路径</h2></div>
    <button class="sec-more" @click="open('岗位路径总览')">查看更多<ChevronRight :size="16"/></button>
   </div>
   <div class="cp-box">
    <aside class="cp-nav">
     <b class="cp-nav-title">选择岗位</b>
     <div class="cp-group" v-for="(p,i) in majors" :key="p.name">
      <small><component :is="p.icon" :size="15"/>{{p.name}}</small>
      <div class="cp-opts"><button v-for="j in jobs.filter(j=>j.major===i)" :key="j.title" :class="{on:j.title===job.title}" @click="chooseJob(j)">{{j.title}}<ChevronRight :size="14"/></button></div>
     </div>
    </aside>
    <div class="cp-main">
     <div class="cp-inner">
      <div class="cp-head">
       <div class="cp-title-row">
        <div class="cp-tinfo"><h3>{{job.title}}</h3><p>{{job.summary}}</p></div>
        <button class="cp-plan-btn" @click="showPlan(job.major)">查看培养方案<ArrowUpRight :size="18"/></button>
       </div>
       <div class="cp-chart" :style="{backgroundImage:'url('+asset('@design/route-map.png')+')'}">
        <button v-for="(s,i) in job.stages.slice(0,4)" :key="i" class="cp-station" :style="{left:(routePositions[i].left/1280*100)+'%',top:routePositions[i].top+'px',width:routePositions[i].w+'px'}" :class="{on:mapStage===i}" @click="mapStage=i"><i>{{i+1}}</i><b>{{s.name}}</b></button>
       </div>
      </div>
      <div class="cp-detail">
       <div class="cp-dhead">
        <div class="cp-dtitle"><small>第 {{mapStage+1}} 站</small><h4>{{jobStage.name}}</h4></div>
        <div class="cp-outcomes"><p><Compass :size="16"/>{{jobStage.skill}}</p><p><Anchor :size="16"/>{{jobStage.task}}</p></div>
       </div>
       <div class="cp-courses">
        <b>进入关联课程</b>
        <div class="cp-clist"><button class="cp-citem" v-for="c in jobStage.courses" :key="c.id" @click="showCourse(c)"><img :src="asset(c.cover)" alt=""><span><b>{{c.title}}</b><small>{{courseHours(c)}} 学时 · 课程导读</small></span><ArrowRight :size="20"/></button></div>
       </div>
      </div>
     </div>
    </div>
   </div>
  </div>
 </section>

 <!-- M07 虚拟仿真实训 -->
 <section id="s5" class="v4-sec vb-sec">
  <i class="vb-bgpic" :style="{backgroundImage:'url('+asset('@design/lab-deep-bg.jpg')+')'}"></i>
  <div class="vb-mask"></div>
  <div class="sec-inner vb-inner">
   <div class="sec-head">
    <div class="sec-mark"><img class="sec-bi" :src="asset('@design/brand-icon-light.svg')" alt=""><div class="sec-en light">VIRTUAL SIMULATION</div><h2 class="light">虚拟仿真实训基地</h2></div>
    <a class="sec-more dark" :href="sim" target="_blank">查看更多<ChevronRight :size="16"/></a>
   </div>
   <div class="vb-body">
    <div class="vb-banner" :style="{backgroundImage:'url('+asset('@design/lab-banner.jpg')+')'}">
     <div class="vb-btext"><h3><a :href="baseReport" target="_blank">现代航运虚拟仿真实训基地<ChevronRight :size="20"/></a></h3><p>入选国家级职业教育示范性虚拟仿真实训基地培育项目。<br>校方建设规划涵盖航海、轮机、船舶电子电气、港口与航运、国际邮轮乘务五个中心。</p></div>
     <div class="vb-bstats"><div><strong>2</strong><span>建设平台</span></div><div><strong>5</strong><span>规划中心</span></div><div><strong>17</strong><span>核心课程覆盖</span></div></div>
    </div>
    <div class="vb-main">
     <div class="vb-tabs"><button v-for="(item,i) in labs" :key="item.id" :class="{on:labIdx===i}" @click="labIdx=i;labExpand=false">{{item.area + '\n' + item.title}}</button></div>
     <div class="vb-detail">
      <img class="vb-art-card" :src="asset('@design/lab-ship-card.webp')" alt="">
      <div class="vb-art-fade"></div>
      <div class="vb-dtext">
       <h3>{{labDetail.area}} · {{labDetail.title}}</h3>
       <div class="vb-fields">
        <div class="vb-field"><Calendar :size="24"/><span class="lbl">开展时间：</span><span class="val">大二下学期 ～ 大三上学期（通常持续 2-3 周）</span></div>
        <div class="vb-field"><Monitor :size="24"/><span class="lbl">依托场地：</span><span class="val">国家级职业教育现代航运虚拟仿真实训基地</span></div>
        <div class="vb-field vb-core"><ScrollText :size="24"/><span class="lbl">核心内容：</span><div class="vb-core-r"><p :class="{clamp: !labExpand}">{{labCoreText}}</p><button @click="labExpand=!labExpand"><span>{{labExpand?'收起内容':'展开更多'}}</span><ChevronsDown :size="16" :class="{up:labExpand}"/></button></div></div>
       </div>
      </div>
      <a class="vb-play" :href="experimentUrlFor(labDetail)" :target="hasExt(labDetail)?'_blank':undefined" aria-label="进入实训演示"></a>
      <a class="vb-go" :href="experimentUrlFor(labDetail)" :target="hasExt(labDetail)?'_blank':undefined"><img :src="asset('@design/ai-spark.svg')" alt=""><span>前往探索</span></a>
     </div>
    </div>
   </div>
  </div>
 </section>

 <!-- 内嵌网页模块（嵌入原型站的真实岗位/学习/课程地图与专业群图谱） -->
 <section id="sEmbed" class="v4-sec em-sec">
  <div class="sec-inner">
   <div class="sec-head">
    <div class="sec-mark"><img class="sec-bi" :src="asset('@design/brand-icon.svg')" alt=""><div class="sec-en">CLUSTER OVERVIEW</div><h2>内嵌网页模块</h2></div>
    <button class="sec-more" @click="open('内嵌网页预览')">查看更多<ChevronRight :size="16"/></button>
   </div>
   <div class="em-box">
    <img v-if="embedImage" class="em-demo-img" :src="embedImage" alt="内嵌网页演示图">
    <template v-else>
     <div class="em-bar">
      <div class="em-tabs"><button v-for="(p,i) in embedPages" :key="p.id" :class="{on:embedTab===i}" @click="chooseEmbed(i)">{{p.title}}</button></div>
      <a v-if="currentEmbed" class="em-ext" :href="currentEmbed.src" target="_blank" rel="noopener">在新窗口打开<ArrowUpRight :size="15"/></a>
     </div>
     <div class="em-stage"><template v-for="(p,i) in embedPages" :key="p.id"><iframe v-if="visitedEmbeds.includes(i)" v-show="embedTab===i" :src="p.src" :title="p.title" class="em-live-iframe" sandbox="allow-scripts allow-same-origin allow-forms allow-popups"></iframe></template></div>
    </template>
   </div>
  </div>
 </section>

 <!-- M08 知识图谱 -->
 <section id="sKg" class="v4-sec kg-sec">
  <div class="sec-inner">
   <div class="sec-head">
    <div class="sec-mark"><img class="sec-bi" :src="asset('@design/brand-icon.svg')" alt=""><div class="sec-en">CLUSTER OVERVIEW</div><h2>知识图谱</h2></div>
    <button class="sec-more" @click="open('知识图谱大图预览')">查看更多<ChevronRight :size="16"/></button>
   </div>
   <div class="kg-box">
    <div class="kg-left"><div class="kg-imgbox"><img :src="asset('@design/kg-main.png')" alt="知识图谱概览"></div></div>
    <div class="kg-right">
     <div class="kg-structure">
      <div class="kg-ct"><b>图谱结构</b></div>
      <div class="kg-pyr-wrap">
       <img class="kg-pyr" :src="asset('@design/graph-pyramid.svg')" alt="四层图谱结构">
       <template v-for="l in kgLayers" :key="l.title">
        <div class="kg-ltxt" :style="{left:l.tx+'px',top:l.ty+'px'}"><b :style="{color:l.color}">{{l.title}}</b><small>{{l.sub}}</small></div>
        <div class="kg-line" :style="{left:l.lx+'px',top:l.ly+'px'}"><i :style="{borderColor:l.color}"></i><em :style="{background:l.color}"></em></div>
       </template>
      </div>
     </div>
     <div class="kg-hot">
      <div class="kg-ct"><b>热门知识点</b></div>
      <div class="kg-tags-stage">
       <button v-for="(t,i) in hotTags" :key="i" class="kg-tag" :class="'t-'+t.kind" :style="tagStyle(t)" @click="showCourse(courses[t.cid])"><img :src="asset(t.icon)" :style="{width:t.is+'px',height:t.is+'px'}"><span :style="{fontSize:t.fs+'px'}">{{t.text}}</span></button>
      </div>
     </div>
    </div>
   </div>
  </div>
 </section>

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
 <div v-else-if="mode==='内嵌网页预览'" class="embed-preview-blank"><img v-if="embedImage" :src="embedImage" alt="内嵌网页演示图"><iframe v-else-if="currentEmbed" :key="'dlg-'+currentEmbed.id" :src="currentEmbed.src" :title="currentEmbed.title+'预览'" style="width:100%;height:70vh;border:0;display:block" sandbox="allow-scripts allow-same-origin allow-forms allow-popups"></iframe></div>
 <img v-else-if="mode==='知识图谱大图预览'" :src="asset('@design/kg-main.png')" style="width:100%;display:block" alt="知识图谱大图">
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
