<script setup>
import {ref,computed,onMounted,nextTick} from 'vue'
import {ArrowUpRight,ArrowRight,ArrowUp,ChevronRight,Sparkles,Menu,X,Scan,Anchor,Layers,MapPin,Send,Globe2,BookOpen,ShieldCheck,Boxes,ScanLine,RotateCw,Compass,ChevronDown,ChevronLeft,Award,GraduationCap,Clock3,Check,Map,Ship,Orbit,Navigation,ArrowDown,Plus,BookOpenCheck,LifeBuoy,Lightbulb,BriefcaseBusiness,Network,Medal,Route,Flag,Radio,MousePointerClick,ScanEye,ShipWheel,Milestone,Info,Expand} from 'lucide-vue-next'
import {majors,shared,sim} from './data'
import {courses,profiles,jobs,cruiseLibrary} from './content'
import {labs,baseReport} from './labs'
import {products,productUrls,experimentUrls,mockProduct} from './embed'
import {useRollNumber} from './useRollNumber'
const nav=['首页','专业群概况','专业建设','课程建设','岗位学习路径','虚拟仿真','图谱与地图'], active=ref(0), menu=ref(false),idx=ref(0),m=computed(()=>majors[idx.value]),stats=ref(),nums=useRollNumber(stats,[4,8,24,17],900)
const asset=s=>s.startsWith('@')?'./'+s.slice(1):s
const labels=['群内专业','共享安全课程','岗位课程','仿真覆盖课程']
const dialog=ref(),mode=ref(''),question=ref(''),chats=ref([]),chatbox=ref(),askInput=ref()
const suggestions=[['如何成为三副？','轮机专业学什么？','有哪些仿真实训？'],['邮轮专业学什么？','电气专业就业方向？','有哪些共享课？'],['航海技术学几年？','三管轮要学什么？','有哪些专业？']]
const round=ref(0),hints=computed(()=>suggestions[round.value]),solid=ref(false)
let ticking=false
function spy(){
 ticking=false
 if(lab.value)return
 solid.value=scrollY>38
 active.value=window.innerHeight+window.scrollY>=document.documentElement.scrollHeight-3?6:nav.reduce((a,_,i)=>document.getElementById('s'+i).getBoundingClientRect().top<=Math.max(innerHeight*.35,document.querySelector('header').offsetHeight+5)?i:a,0)
}
onMounted(()=>{spy();window.addEventListener('scroll',()=>{if(!ticking){ticking=true;requestAnimationFrame(spy)}},{passive:true})})
function go(i,k=idx.value){dialog.value?.close();menu.value=false;if(k!==idx.value)select(k);nextTick(()=>document.getElementById('s'+i).scrollIntoView({behavior:'smooth'}))}
function open(v){mode.value=v;dialog.value.showModal();if(v==='小航 · 专业群智能助手')nextTick(()=>askInput.value.focus())}
function ask(q){
 q=q.trim();open('小航 · 专业群智能助手');if(!q)return
 let i=[/三副|驾驶|航海技术(?!专业群)|五年|水手/,/轮机|三管轮|柴油|动力/,/电子|电气|通信|电站/,/邮轮|乘务|餐饮|客舱/].findIndex(r=>r.test(q))
 let a='',target=1,b=majors[i>=0?i:idx.value]
 if(/安全|共享/.test(q)){a='课程图列出八项基础安全教育，包括'+shared.join('、')+'。';target=3}
 else if(/仿真|实训|模拟/.test(q)){a=i<0?'可以从驾驶台、机舱、通信导航和邮轮服务四个场景了解实训。2024 年校方披露，仿真资源覆盖 17 门专业核心课程。':b.lab+'。'+b.task;target=5}
 else if(/哪些专业|几个专业|组成|专业群|什么专业/.test(q)&&i<0){a=majors.map(v=>v.name+'负责'+v.role).join('，')+'。'}
 else if(/师资|老师|教师|学时|学制|荣誉|几年/.test(q)){a=b.name+'（'+b.year+'），总学时为 '+b.hours+'。'+b.award+'。按培养方案要求，'+b.teacher;target=2}
 else if(/课程|学什么|学哪些/.test(q)){a=b.name+'方向的岗位课程有'+b.courses.join('、')+'。';target=3}
 else if(i>=0||/就业|岗位|证书/.test(q)){a='以'+b.name+'为例，面向'+b.job+'、'+b.other+'等岗位。可先学习《'+b.courses[0]+'》，再通过'+b.train+'训练提升'+b.skill+'能力。相关证书为'+b.cert+'，具体取证条件以主管部门规定为准。';target=4}
 else a='现有资料还不能回答这个问题。可以问我四个专业的课程、师资要求、就业方向或实训内容。'
 chats.value.push({q,a,target,i:i>=0?i:idx.value});question.value='';nextTick(()=>chatbox.value.scrollTop=chatbox.value.scrollHeight)
}
const statsIcons=[Layers,ShieldCheck,BookOpen,Boxes]
const coords=[[29,34],[76,71],[39,74],[77,40]]
const contexts=[
 ['航行安全','驾驶台根据海图、气象与船舶动态制定航行计划。靠离泊时，驾驶员向机舱传达车令，和轮机员协同调整推进动力。','远洋运输 · 港航服务','驶入雾区','能见度下降时，哪个专业负责统筹驾驶台的瞭望、定位与避碰？'],
 ['动力运维','机舱为全船提供推进动力和辅助用能。轮机员执行驾驶台的车令，与电子电气员一起保障动力设备稳定运行。','船舶运营 · 机务管理','机舱值班','柴油机运转参数出现异常，主要由哪个专业的人员检查动力设备？'],
 ['智能船舶','集控室连接船舶电站、机舱自动化系统和通信导航设备。电子电气员维护信号与供电，让驾驶台和机舱保持联络。','智能航运 · 船舶装备','信号中断','通信导航设备的供电和信号需要排查，最对口的是哪个专业？'],
 ['海上文旅','旅客服务区连接前厅、客舱与餐饮部门。乘务人员协调旅客需求，在航程变动时配合驾驶台向旅客传达信息。','国际邮轮 · 海洋旅游','旅客登轮','旅客希望调整客舱并确认特殊餐食，应由哪个专业的服务团队协调？']
]
const context=computed(()=>contexts[idx.value])
const tab=ref(0)

const abilities=[
 [['规划航线','海图识读与船舶定位',[0,2]],['组织值班','判断会遇局面与避碰',[1,5]],['管理货物','货物积载与系固',[3,4]]],
 [['管理动力','主辅机操作与巡检',[0,1]],['检修设备','动力设备拆装与维护',[2,3]],['机舱协作','值班交接与沟通',[4,5]]],
 [['管理电站','电气设备检查与维护',[0,5]],['维护自控系统','监控机舱运行参数',[1,0]],['调试通信设备','通信与导航设备维护',[2,4]]],
 [['前厅接待','登轮手续与英语问询',[0,4]],['客舱服务','旅客入住与需求协调',[1,0]],['餐饮与娱乐','用餐安排与活动接待',[2,3]]]
]

const rows=computed(()=>[
 ['思政为魂','职业素养',GraduationCap,['思想道德与法治','习近平新时代中国特色社会主义思想概论','毛泽东思想和中国特色社会主义理论体系概论']],
 ['双创为翼','创新实践',Lightbulb,['创新创业教育','人工智能通识','智能船舶概论','职业生涯与规划']],
 ['共享为基','基础安全',ShieldCheck,shared],
 ['岗课为体','岗位课程',BookOpen,m.value.courses],
 ['赛证为径','赛证融通',Medal,[idx.value===3?'酒店服务、导游服务等赛项':'中国海员技能大比武',m.value.cert]],
 ['就业为本','职业面向',BriefcaseBusiness,[m.value.job,m.value.other]]
])
const mapStage=ref(0),test=ref(0),choice=ref(-1),correct=ref(0)
function select(i){
 idx.value=(i+4)%4
 metric.value=0
 tab.value=0
 chooseJob(jobs.find(j=>j.major===idx.value))
}
function start(){test.value=0;choice.value=-1;correct.value=0;open('船上分工挑战')}
function answer(i){if(choice.value>=0)return;choice.value=i;if(i===order[test.value])correct.value++}
const order=[2,0,3,1]
const type=ref(0),prompts=['向小航提问，了解专业、课程与就业方向','搜索课程，如「船舶电气」','输入岗位，如「三副」']
function search(q){
 if(!type.value)return ask(q);if(!q.trim()){question.value=type.value===1?'船舶电气':'三副';q=question.value}
 const key=q.trim(),found=type.value===1?courses.filter(c=>c.title.includes(key)):jobs.filter(j=>j.title.includes(key))
 const results=found.map(v=>v.title)
 if(!results.length)results.push('未找到匹配项。可试试「导航」「邮轮」或「三副」。')
 chats.value.push({q:key,a:results.join('、'),target:type.value===1?3:4,i:found[0]?.major??idx.value,courseQuery:type.value===1?key:'',job:type.value===2?found[0]:null})
 question.value='';ask('')
 nextTick(()=>chatbox.value.scrollTop=chatbox.value.scrollHeight)
}
const profile=computed(()=>profiles[idx.value]),metric=ref(0)
const numbers=computed(()=>profile.value.metrics[metric.value])
const ratio=computed(()=>Math.round(numbers.value[3]/numbers.value[2]*1000)/10)
const mapView=ref(false),query=ref(''),category=ref('全部课程'),page=ref(0)
const matches=computed(()=>courses.filter(c=>c.title.includes(query.value.trim())&&(
 category.value==='全部课程'||(category.value==='已接入门户'&&c.url)||category.value===c.kind)))
const pages=computed(()=>Math.ceil(matches.value.length/4))
const featured=[0,6,12,18]
const visibleCourses=computed(()=>{
 const ordered=category.value==='全部课程'&&!query.value
  ? [...matches.value.filter(c=>featured.includes(c.id)),...matches.value.filter(c=>!featured.includes(c.id))]
  : matches.value
 return ordered.slice(page.value*4,page.value*4+4)
})
function resetCourses(){query.value='';category.value='全部课程';page.value=0}
function viewCourses(i){resetCourses();query.value=courses.find(c=>c.major===i).title;mapView.value=false;go(3)}
const job=ref(jobs[0]),jobQuery=ref('')
const jobOptions=computed(()=>jobs.filter(j=>j.title.includes(jobQuery.value.trim())||majors[j.major].name.includes(jobQuery.value.trim())))
const jobStage=computed(()=>job.value.stages[mapStage.value])
function chooseJob(j){job.value=j;mapStage.value=0}
const selectedCourse=ref(courses[0]),exercise=ref(false)
function showCourse(c){selectedCourse.value=c;exercise.value=false;open('课程导读')}
function showPlan(i){if(i!==idx.value)select(i);open('培养方案摘要')}
function openJob(j){go(4,j.major);chooseJob(j)}
function followChat(c){
 if(c.target===3){resetCourses();mapView.value=/安全|共享/.test(c.q);if(c.courseQuery){mapView.value=false;query.value=c.courseQuery}}
 go(c.target,c.i)
 if(c.job)chooseJob(c.job)
}
const productIndex=ref(0)
const product=computed(()=>products[productIndex.value])
const productDocument=computed(()=>{
 if(!product.value.image)return mockProduct(product.value.id)
 const image=asset(product.value.image)
 return '<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><style>body{margin:0;background:#edf5fa}img{width:100%;display:block}@media(max-width:600px){img{min-width:750px}}</style><img alt="'+product.value.title+'产品界面参考" src="'+image+'"></html>'
})
const publicLabCount=Object.values(experimentUrls).filter(Boolean).length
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
 else if(returning)go(5)
}
function submitLab(i){
 if(labChoice.value!==null)return
 labChoice.value=i
 if(i===labStage.value[3])labScore.value++
}
function nextLabStep(){labStep.value++;labChoice.value=null}
function exitLab(){location.hash='s5'}
function labCourse(){
 const c=courses[lab.value.course]
 history.replaceState(null,'',location.pathname+location.search+'#s5')
 lab.value=null
 nextTick(()=>{go(5);nextTick(()=>showCourse(c))})
}
onMounted(()=>{syncLab();window.addEventListener('hashchange',syncLab)})
</script>
<template>
<header v-show="!lab" :class="{solid:solid||menu}"><div class="wrap bar">
<button @click="go(0)" class="brand"><span class="school"><img :src="asset('@logo.png')" alt="浙江国际海运职业技术学院"><img class="seal" :src="asset('@logo.png')" alt=""></span></button>
<nav :class="{show:menu}"><button v-for="(v,i) in nav" :class="{on:active===i}" @click="go(i)">{{v}}</button></nav>
<a class="official" href="https://www.zimc.cn/" target="_blank"><Globe2 :size="18"/>学校官网<ArrowUpRight :size="16"/></a>
<button class="menu" @click="menu=!menu" aria-label="导航"><component :is="menu?X:Menu"/></button>
</div></header>
<main v-show="!lab" @click="menu=false">
<section id="s0">
<div class="sea" :style="{backgroundImage:'url('+asset('@sail.jpg')+')'}"></div>
<div class="wrap hero">
<svg class="bearing" viewBox="0 0 700 700" aria-hidden="true">
<circle cx="350" cy="350" r="310" stroke="#fff" stroke-width="0.8" opacity=".5" fill="none"/>
<path v-for="j in 180" :transform="'rotate('+j*2+' 350 350)'" :d="'M350 40V'+(j%15===0?60:j%5===0?53:46)" stroke="white" :stroke-width="j%15===0?2:1"/>
<circle cx="350" cy="350" r="292" stroke="white" stroke-dasharray="2 6" opacity=".5" fill="none"/>
</svg>
<div class="intro">
<div class="honor"><span></span>浙江省高水平专业群<span></span></div>
<h1>航海技术专业群</h1>
<div class="sub">MARITIME TECHNOLOGY CLUSTER</div>
<div class="console">
<div class="hello"><img :src="asset('@bot.png')" alt="领航员小航"><strong>你好，我是小航</strong><span>专业群智能助手</span></div>
<form class="ask" @submit.prevent="search(question)">
<input v-model="question" :placeholder="prompts[type]" aria-label="提问或检索">
<div class="tools"><button type="button" v-for="(t,i) in ['智能问答','查课程','找岗位']" :class="{picked:i===type}" @click="type=i"><component :is="[Sparkles,BookOpen,BriefcaseBusiness][i]" :size="16"/>{{t}}</button>
<button class="send"><Send :size="17"/>{{type?'开始查找':'开始对话'}}</button></div>
</form>
<div class="hints"><button v-for="q in hints" @click="ask(q)">{{q}}</button><button class="renew" @click="round=(round+1)%3" aria-label="换一批问题"><RotateCw :size="16"/></button></div>
</div></div>
<button class="explore" @click="go(1)"><span class="pulse"><Plus :size="20"/></span>探索船舶剖面<ChevronRight :size="16"/></button>
<div class="stats" ref="stats"><button v-for="(s,i) in labels" @click="open('数据口径与来源')"><div class="badge"><component :is="statsIcons[i]" :size="37" stroke-width="1.5"/></div><div><strong>{{nums[i]}}</strong>{{['个','门','项','门'][i]}}<small>{{s}}</small></div><ArrowUpRight class="statArrow" :size="16"/></button></div>
</div></section>
<section id="s1"><div class="wrap">
<div class="sectionTitle"><div><div class="en">CLUSTER OVERVIEW</div><h2>专业群概况</h2></div><button class="plain" @click="open('专业群建设架构')"><Network/>查看建设架构<ArrowUpRight/></button></div>
<div class="cutaway">
<div class="diagram"><img :src="asset('@cut.jpg')" alt="船舶教学剖面示意图">
<button v-for="(p,i) in majors" :aria-label="p.place" :class="['pin','pin'+i,{chosen:idx===i}]" :style="{left:coords[i][0]+'%',top:coords[i][1]+'%'}" @click="select(i)"><span>{{p.place}}</span><i></i></button>
</div>
<div class="legend"><div class="kicker"><component :is="m.icon"/> {{m.place}}<i></i>{{m.role}}</div><h3>{{m.name}}</h3><p>{{context[1]}}</p><div class="industry"><Anchor :size="17"/>{{context[2]}}</div><button class="blue" @click="go(2)">了解专业建设 <ArrowRight/></button><div class="arrows"><button @click="select(idx-1)" aria-label="上一专业"><ChevronLeft/></button><button @click="select(idx+1)" aria-label="下一专业"><ChevronRight/></button></div></div>
</div>
<div class="foundation"><b><Layers/>共同支撑</b><span v-for="v in ['基础安全教育','船员职业素养','校企协同实训','岗位实习与双师指导']">{{v}}</span></div>
</div></section>
<section id="s2" class="build"><div class="wrap">
<div class="sectionTitle"><div><div class="en">PROGRAMS</div><h2>专业建设</h2></div>
<div class="tabs"><button v-for="(p,i) in majors" :class="{chosen:idx===i}" @click="select(i)">{{p.name}}</button></div></div>
<div class="program">
<article class="programText">
<div class="programHead"><component :is="m.icon"/><div><small>{{m.code}}　/　{{m.year}}</small><h3>{{m.name}}</h3></div></div>
<div class="stageChoice" v-if="profile.metrics.length>1"><button v-for="(stage,i) in profile.metrics" :class="{chosen:metric===i}" @click="metric=i">{{stage[0]}}</button></div>
<div class="programMetrics"><div v-for="([icon,label,value,unit]) in [[Clock3,'基本学制',idx===0?5:3,'年'],[GraduationCap,'毕业学分',numbers[1],'分'],[BookOpen,'培养总学时',numbers[2],'学时'],[Anchor,'实践学时',numbers[3],'学时']]"><component :is="icon"/><small>{{label}}</small><strong>{{value}}<em>{{unit}}</em></strong></div></div>
<div class="practice"><span>实践教学占比</span><div><i :style="{width:ratio+'%'}"></i></div><b>{{ratio}}%</b></div>
<div class="links"><button v-for="(v,i) in ['培养目标','师资团队','荣誉与沿革']" :class="{on:tab===i}" @click="tab=i">{{v}}</button></div>
<template v-if="tab===0"><p class="goal">{{profile.goal}}</p><div class="features"><span v-for="v in profile.features"><Check :size="15"/>{{v}}</span></div></template>
<template v-else-if="tab===1"><div class="people"><component v-for="[name,title,url] in profile.people" :is="url?'a':'div'" :href="url" target="_blank"><span>{{name.slice(0,1)}}</span><div><b>{{name}}</b><small>{{title}}</small></div><ArrowUpRight v-if="url" :size="15"/></component></div><p class="goal">{{m.teacher}}</p></template>
<template v-else><p class="award"><Award :size="20"/>{{m.award}}</p><div class="timeline"><div v-for="[year,about,url] in profile.events"><b>{{year}}</b><a v-if="url" :href="url" target="_blank">{{about}}<ArrowUpRight :size="15"/></a><span v-else>{{about}}</span></div></div></template>
</article>
<aside class="programAside"><figure><img :src="asset(m.pic)" :alt="m.caption"><figcaption>{{m.caption}}</figcaption></figure>
<div class="programLinks">
<a :href="m.url" target="_blank"><Globe2/><span><b>学校专业介绍</b><small>招生网 · 官方资料</small></span><ArrowUpRight/></a>
<a v-if="profile.library" :href="profile.library" target="_blank"><Boxes/><span><b>专业教学资源库</b><small>超星 · 公开入口</small></span><ArrowUpRight/></a>
<button @click="open('专业能力图谱')"><Network/><span><b>专业能力图谱</b><small>依据培养方案整理</small></span><ChevronRight/></button>
<button @click="showPlan(idx)"><GraduationCap/><span><b>培养方案摘要</b><small>学分、学时与培养目标</small></span><ChevronRight/></button>
<button @click="viewCourses(idx)"><BookOpen/><span><b>查看代表课程</b><small>课程门户与导读</small></span><ChevronRight/></button>
</div></aside></div>
</div></section>
<section id="s3" class="learning"><div class="wrap">
<div class="sectionTitle"><div><div class="en">COURSE LIBRARY</div><h2>课程建设</h2></div><div class="viewTabs"><button :class="{chosen:!mapView}" @click="mapView=false"><BookOpen/>课程学习</button><button :class="{chosen:mapView}" @click="mapView=true"><Network/>课程体系</button></div></div>
<template v-if="!mapView">
<div class="courseToolbar"><div class="filters"><button v-for="v in ['全部课程','专业核心','专业基础','公开拓展','已接入门户']" :class="{chosen:category===v}" @click="category=v;page=0">{{v}}</button></div>
<div class="courseTools"><label class="courseSearch"><Scan :size="17"/><input v-model="query" @input="page=0" placeholder="搜索课程" aria-label="搜索课程"><button v-if="query" @click="query='';page=0" aria-label="清空搜索"><X :size="15"/></button></label><small>{{matches.length}} 门课程</small></div></div>
<div class="courseGrid" v-if="visibleCourses.length">
<article class="courseCard" v-for="c in visibleCourses" :key="c.id">
<component :is="c.url?'a':'button'" :href="c.url" target="_blank" class="courseCover" @click="!c.url&&showCourse(c)"><img :src="asset(c.cover)" :alt="c.title"><span>{{c.url?'超星课程':c.kind}}</span></component>
<div class="courseBody"><small>{{majors[c.major].name}}</small><h3>{{c.title}}</h3><p>{{c.summary}}</p>
<div class="courseFacts" v-if="c.hours"><span><Clock3/>{{c.hours}} 学时</span><span><GraduationCap/>{{c.credits}} 学分</span></div><div v-else class="courseFacts"><span><Globe2/>公开课程门户</span></div>
<div class="courseAction"><a v-if="c.url" :href="c.url" target="_blank">进入课程<ArrowUpRight/></a><button v-else @click="showCourse(c)">开始导读<ArrowRight/></button><button v-if="c.url" class="more" @click="showCourse(c)">课程导读</button><small v-else>门户待接入</small></div>
</div></article></div>
<div class="empty" v-else><BookOpen/><h3>没有找到匹配课程</h3><button class="plain" @click="resetCourses()">清除筛选</button></div>
<div class="pager" v-if="pages>1"><button @click="page--" :disabled="!page" aria-label="上一页"><ChevronLeft/></button><button v-for="i in pages" @click="page=i-1" :class="{chosen:page===i-1}">{{i}}</button><button @click="page++" :disabled="page===pages-1" aria-label="下一页"><ChevronRight/></button></div>
</template>
<template v-else>
<div class="systemBox"><div><h3>四专业共享课程基础</h3><p>根据课程架构图整理基础安全、岗位课程与赛证融通的关系。</p></div><button class="plain" @click="open('专业群课程架构原图')"><Expand/>查看原图</button></div>
<div class="systemRows"><div v-for="r in rows.slice(0,3)"><b><component :is="r[2]"/>{{r[0]}}</b><span v-for="v in r[3]">{{v}}</span></div></div>
<div class="systemMajors"><div v-for="(p,i) in majors"><h3><component :is="p.icon" :size="21"/>{{p.name}}</h3><p>{{p.skill}}</p><button @click="viewCourses(i)">查看代表课程<ArrowRight :size="16"/></button></div></div>
</template></div></section>
<section id="s4" class="career"><div class="wrap">
<div class="sectionTitle"><div><div class="en">CAREER ROUTES</div><h2>岗位学习路径</h2></div><small class="stageNote">根据培养方案整理的学习建议</small></div>
<div class="careerGrid">
<div class="jobMobile"><small>选择岗位</small><b>{{job.title}}</b><ChevronDown :size="17"/><select aria-label="选择岗位" :value="job.title" @change="chooseJob(jobs.find(j=>j.title===$event.target.value))"><optgroup v-for="(p,i) in majors" :label="p.name"><option v-for="j in jobs.filter(j=>j.major===i)" :value="j.title">{{j.title}}</option></optgroup></select></div>
<aside class="jobList"><b>选择岗位</b><label class="courseSearch"><Scan :size="16"/><input v-model="jobQuery" placeholder="搜索岗位" aria-label="搜索岗位"></label>
<div v-for="(p,i) in majors" v-show="jobOptions.some(j=>j.major===i)"><small><component :is="p.icon"/>{{p.name}}</small><button v-for="j in jobOptions.filter(j=>j.major===i)" :class="{chosen:j.title===job.title}" @click="chooseJob(j)">{{j.title}}<ChevronRight :size="16"/></button></div>
<p v-if="!jobOptions.length">没有找到匹配岗位</p></aside>
<div class="careerMain">
<div class="careerHeader"><div><small>{{majors[job.major].name}}</small><h3>{{job.title}}</h3><p>{{job.summary}}</p></div><button class="plain" @click="showPlan(job.major)">查看培养方案<ArrowUpRight/></button></div>
<div class="chart" :style="{backgroundImage:'url('+asset('@isles.jpg')+')'}">
<svg viewBox="0 0 800 184" preserveAspectRatio="none" aria-hidden="true"><path d="M100 105 C165 105 218 63 300 63 S425 105 500 105 629 63 700 63" fill="none" stroke="#2785a2" stroke-width="2.5" stroke-dasharray="7 4"/></svg>
<button v-for="(s,i) in job.stages" :class="{chosen:mapStage===i}" @click="mapStage=i"><i>{{i+1}}</i><b>{{s.name}}</b></button></div>
<div class="stageDetails"><div><div class="stageLabel">第 {{mapStage+1}} 站</div><h3>{{jobStage.name}}</h3><p><Compass/>{{jobStage.skill}}</p><p><Anchor/>{{jobStage.task}}</p></div>
<div class="stageCourses"><b>进入关联课程</b><button v-for="c in jobStage.courses" @click="showCourse(c)"><img :src="asset(c.cover)" alt=""><span>{{c.title}}<small>{{c.url?'超星门户与导读':c.hours+' 学时 · 课程导读'}}</small></span><ArrowRight/></button></div></div>
<div class="certNote" v-if="job.certificate"><Award :size="17"/>{{job.certificate}}</div>
<div class="stageNav"><button v-if="mapStage>0" @click="mapStage--"><ChevronLeft :size="16"/>上一站</button><button v-if="mapStage<job.stages.length-1" @click="mapStage++">下一站 · {{job.stages[mapStage+1].name}}<ChevronRight :size="16"/></button><button v-else @click="go(5,job.major)">查看相关实训<ArrowRight :size="16"/></button></div>
</div></div></div></section>
<section id="s5" class="training"><div class="wrap">
<div class="sectionTitle"><div><div class="en">VIRTUAL SIMULATION</div><h2>虚拟仿真实训</h2></div><a class="plain" :href="sim" target="_blank">查看校方建设报道<ArrowUpRight/></a></div>
<div class="trainingHero" :style="{backgroundImage:'url('+asset('@bridge.jpg')+')'}">
<div><h3>现代航运虚拟仿真实训基地</h3><p>入选国家级职业教育示范性虚拟仿真实训基地培育项目。校方建设规划涵盖航海、轮机、船舶电子电气、港口与航运、国际邮轮乘务五个中心。</p><a :href="baseReport" target="_blank">查看基地获批与建设规划<ArrowUpRight :size="17"/></a></div>
<dl><div><dt>2</dt><dd>建设平台</dd></div><div><dt>5</dt><dd>规划中心</dd></div><div><dt>17</dt><dd>核心课程覆盖 · 2024</dd></div></dl>
</div>
<div class="trainingTitle"><h3>实训项目</h3><small>{{publicLabCount ? '项目含校方入口及网页演示' : '网页练习演示 · 校方实验入口待接入'}}</small></div>
<div class="trainingCards">
<article v-for="item in labs" :key="item.id">
<a class="labCover" :href="experimentUrls[item.id]||'#lab/'+item.id" :target="experimentUrls[item.id]?'_blank':undefined"><img :src="asset(item.cover)" :alt="item.title"></a>
<div class="labBody"><small>{{item.area}}</small><h3>{{item.title}}</h3><p>{{item.objective}}</p>
<a class="labStart" :href="experimentUrls[item.id]||'#lab/'+item.id" :target="experimentUrls[item.id]?'_blank':undefined">{{experimentUrls[item.id]?'进入实训':'开始练习'}}<ArrowRight :size="17"/></a></div>
</article></div></div></section>
<section id="s6" class="products"><div class="wrap">
<div class="sectionTitle"><div><div class="en">LEARNING TOOLS</div><h2>图谱与学习地图</h2></div></div>
<div class="productShell">
<div class="productBar"><div role="tablist" aria-label="嵌入工具"><button v-for="(p,i) in products" role="tab" :aria-selected="i===productIndex" :class="{chosen:i===productIndex}" @click="productIndex=i"><component :is="[Network,Lightbulb,Layers,Map][i]" :size="18"/>{{p.title}}</button></div>
<div class="productActions"><small>{{productUrls[product.id]?'在线产品':product.image?'已提供的产品界面样例':'航海内容演示'}}</small><a v-if="productUrls[product.id]" :href="productUrls[product.id]" target="_blank">在新窗口打开<ArrowUpRight :size="16"/></a><button v-else @click="open(product.title+'预览')"><Expand :size="17"/>放大预览</button></div></div>
<iframe :key="product.id" :title="product.title" :src="productUrls[product.id]||undefined" :srcdoc="productUrls[product.id]?undefined:productDocument" :class="{sample:product.image&&!productUrls[product.id]}" sandbox="allow-scripts allow-same-origin allow-forms allow-popups"></iframe>
</div></div></section>
</main>
<footer v-show="!lab"><div class="wrap"><span class="school"><img :src="asset('@logo.png')" alt="浙江国际海运职业技术学院"><img class="seal" :src="asset('@logo.png')" alt=""></span><button @click="open('数据口径与来源')">资料与数据来源</button><button @click="go(0)">返回顶部 <ArrowUp/></button></div></footer>
<button v-if="active>0&&!lab" class="float" @click="ask('')" aria-label="小航助手"><img :src="asset('@bot.png')" alt="小航"></button>
<main v-if="lab" class="labPage"><div class="wrap">
<a href="#s5" class="backLab"><ChevronLeft :size="18"/>返回实训基地</a>
<div class="labHeading"><div><small>{{lab.area}}　/　网页操作演示</small><h1 id="labTitle" tabindex="-1">{{lab.title}}</h1><p>{{lab.objective}}</p></div><a :href="lab.source" target="_blank" class="plain">{{lab.sourceLabel}}<ArrowUpRight/></a></div>
<article class="labWorkbench">
<div class="labDisplay"><img :src="asset(lab.cover)" :alt="lab.title"><div><h3>训练记录</h3><div class="labReadouts"><button v-for="([name,value],i) in lab.readouts" :class="{selected:evidence===i}" :aria-pressed="evidence===i" @click="evidence=i"><span>{{name}}</span><b>{{value}}</b><ChevronRight :size="14"/></button></div><p class="evidence" aria-live="polite">{{evidence===-1 ? '选择一条记录查看详情' : lab.evidence[evidence]}}</p></div></div>
<div class="labExercise" v-if="!labFinished"><div class="labProgress"><span v-for="(step,i) in lab.stages" :class="{current:i===labStep,done:i<labStep}">{{step[0]}}</span></div><h3>{{labStage[1]}}</h3>
<button v-for="(answer,i) in labStage[2]" class="labAnswer" :class="{correct:labChoice!==null&&i===labStage[3],wrong:labChoice===i&&i!==labStage[3]}" :disabled="labChoice!==null" @click="submitLab(i)">{{answer}}</button>
<div class="labFeedback" v-if="labChoice!==null" aria-live="polite"><b>{{labChoice===labStage[3]?'判断正确':'再核对训练记录'}}</b><p>{{labStage[4]}}</p><button class="blue" @click="nextLabStep">{{labStep===lab.stages.length-1?'查看结果':'下一步'}}<ArrowRight :size="16"/></button></div>
</div>
<div class="labExercise" v-else><h3>练习完成 · {{labScore}} / {{lab.stages.length}}</h3><p>可以查看关联课程，继续学习这一场景所需的知识。</p><div class="labFinish"><button class="blue" @click="labCourse">查看关联课程<ArrowRight :size="16"/></button><button class="plain" @click="resetLab">再练一次</button><button class="plain" @click="exitLab">返回实训基地</button></div></div>
</article></div></main>
<dialog ref="dialog" @click.self="dialog.close()" :class="{wide:mode.includes('架构')||mode==='课程导读'||mode.endsWith('预览')}"><div class="inside"><div class="top"><b>{{mode}}</b><button aria-label="关闭" @click="dialog.close()"><X/></button></div>
<iframe v-if="mode.endsWith('预览')" class="productPreview" :title="product.title" :srcdoc="productDocument" sandbox></iframe>
<img v-else-if="mode.includes('原图')" :src="asset('@map.png')" alt="专业群课程建设架构图">
<div class="courseReader" v-else-if="mode==='课程导读'">
<div class="readerTop"><img :src="asset(selectedCourse.cover)" alt=""><div><small>{{majors[selectedCourse.major].name}}　/　{{selectedCourse.kind}}</small><h3>{{selectedCourse.title}}</h3><p>{{selectedCourse.summary}}</p><p v-if="selectedCourse.hours">{{selectedCourse.hours}} 学时 · {{selectedCourse.credits}} 学分 · {{selectedCourse.practice}} 实践学时</p><a v-if="selectedCourse.url" class="blue" :href="selectedCourse.url" target="_blank">进入超星课程<ArrowUpRight/></a><a v-else-if="selectedCourse.major===3" :href="cruiseLibrary" target="_blank">浏览专业教学资源库<ArrowUpRight/></a><small v-else>课程门户待接入 · 以下为培养方案导读</small></div></div>
<div class="readerLesson"><h4>学习目标</h4><ul><li v-for="v in selectedCourse.units">{{v}}</li></ul><button class="plain" @click="exercise=!exercise">{{exercise?'收起练习':'查看情境练习'}}<ChevronDown/></button><p v-if="exercise">{{selectedCourse.task}}</p></div>
<div class="readerJobs"><b>关联岗位</b><button v-for="j in jobs.filter(j=>j.stages.some(s=>s.courses.some(c=>c.id===selectedCourse.id)))" @click="openJob(j)">{{j.title}}<ArrowRight :size="16"/></button></div>
</div>
<div v-else-if="mode==='培养方案摘要'" class="planDialog"><h3>{{m.name}}</h3><small>{{m.year}}</small><p>{{profile.goal}}</p><table><thead><tr><th>培养阶段</th><th>学分</th><th>总学时</th><th>实践学时</th></tr></thead><tbody><tr v-for="row in profile.metrics"><td v-for="v in row">{{v}}</td></tr></tbody></table><p>方案执笔人 · {{m.writer}}</p><button class="plain" @click="viewCourses(idx)">查看相关课程<ArrowRight/></button></div>
<div v-else-if="mode==='专业能力图谱'" class="abilityDialog"><h3>{{m.name}}</h3><p>根据培养方案整理的岗位能力与所学课程</p><div v-for="([name,description,ids]) in abilities[idx]"><b>{{name}}</b><p>{{description}}</p><template v-for="i in ids"><button v-if="courses.some(c=>c.major===idx&&c.title===m.courses[i])" @click="showCourse(courses.find(c=>c.major===idx&&c.title===m.courses[i]))">{{m.courses[i]}}<ArrowRight :size="15"/></button><span v-else>{{m.courses[i]}}</span></template></div></div>
<div class="architecture" v-else-if="mode==='专业群建设架构'">
<h3>面向现代航运与海洋旅游的技术技能人才</h3>
<div class="achieve"><span v-for="v in ['船舶安全航行','动力稳定运行','智能设备运维','邮轮服务管理']">{{v}}</span></div>
<ArrowUp/><div class="four"><button v-for="(p,i) in majors" @click="go(2,i)"><component :is="p.icon"/><b>{{p.name}}</b>{{p.job}}<small>{{p.skill}}</small></button></div>
<ArrowUp/><div class="achieve"><span v-for="v in ['驾驶与值班','动力与推进','供电与通信','接待与服务']">{{v}}</span></div>
<p>共享基础 · 安全教育、职业素养、校企实训与双师指导</p><b>产业需求　舟山港航服务 / 远洋运输 / 船舶装备 / 国际邮轮</b>
</div>
<template v-else-if="mode==='数据口径与来源'">
<p>按本次提供的四份培养方案与课程架构图组群。航海技术、轮机工程技术、国际邮轮乘务管理为 2025 级，船舶电子电气技术为 2026 级。</p><p>课程图列出 8 门共享安全课程。四个专业“岗课为体”分别列出 7、6、6、5 项，共 24 项，跨专业同名课程分别计入。</p><p>17 门为学校 2024 年报道中的虚拟仿真覆盖数，与本次课程图分开统计。岗位路径与实训情境为方案导读。船舶、剖面、驾驶台背景与小航为 AI 示意图，专业照片取自招生网，课程封面和海图为 AI 示意素材。课程导读、岗位路径与实训练习依据培养方案与公开教学场景整理。</p>
<a :href="sim" target="_blank">虚拟仿真建设报道 ↗</a>　<a href="https://www.zimc.cn/info/1060/55572.htm" target="_blank">交通强国专项试点 ↗</a><p><a v-for="p in majors" :href="p.url" target="_blank">{{p.name}} ↗　</a></p></template>
<template v-else><small>本地资料问答演示 · 根据关键词匹配培养方案和校方资料</small><div ref="chatbox" class="messages"><p>你好！想从哪个专业或岗位开始了解？</p><template v-for="c in chats"><div class="mine">{{c.q}}</div><p>{{c.a}}<br><button class="link" @click="followChat(c)">查看{{nav[c.target]}} →</button></p></template></div><div class="quick"><button v-for="q in hints" @click="ask(q)">{{q}}</button></div><form class="ask reply" @submit.prevent="ask(question)"><input ref="askInput" v-model="question" placeholder="输入你的问题"><button class="send" aria-label="提交"><Send :size="18"/></button></form></template>
</div></dialog>
</template>
