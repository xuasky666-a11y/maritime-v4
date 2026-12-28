import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome',headless:true})
try {
 await Promise.all([1920,390,360,768,1024].map(async width=>{
  const p=await browser.newPage({viewport:{width,height:width===1920?1080:900},reducedMotion:'reduce'})
  const errors=[]
  p.on('pageerror',error=>errors.push(error.message))
  p.setDefaultTimeout(5000)
  const url=pathToFileURL('航海技术专业群-V4.html').href
  await p.goto(url)
  await p.waitForTimeout(1100)
  const l=selector=>p.locator(selector)
  const click=(selector,i=0)=>l(selector).nth(i).click()
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width)
  assert.deepEqual(await l('.filters button').allTextContents(),['全部课程','专业核心','专业基础','公开拓展','已接入门户'])
  await click('.filters button',4)
  assert.equal(await l('.courseCard').count(),3)
  await l('.courseToolbar input').fill('无匹配测试')
  assert.ok(await l('.empty').isVisible())
  await click('.empty button')
  assert.equal(await l('.courseCard').count(),4)
  const f=p.frameLocator('.productShell iframe')
  await f.locator('img').waitFor()
  assert.ok(await f.locator('img').evaluate(e=>e.complete&&e.naturalWidth>0))
  await click('.productBar [role=tab]',1)
  await f.locator('img').waitFor()
  assert.equal(await f.locator('img').getAttribute('alt'),'问题图谱产品界面参考')
  await click('.productBar [role=tab]',2)
  await f.locator('summary').first().click()
  assert.ok(await f.getByText('船舶定位与导航 · 船舶值班与避碰').isVisible())
  await click('.productBar [role=tab]',3)
  await f.getByText('海船三副学习地图').waitFor()
  if([1920,390].includes(width)){
   await click('.productActions button')
   await p.frameLocator('.productPreview').getByText('海船三副学习地图').waitFor()
   await p.keyboard.press('Escape')
   await click('.productBar [role=tab]',0)
   await p.evaluate(()=>scrollTo(0,0))
   await p.screenshot({path:'preview/full'+width+'.png',fullPage:true})
   await p.addStyleTag({content:'header,.float{visibility:hidden!important}'})
   for(const [id,name] of [['s3','courses'],['s5','labs'],['s6','tools']])await l('#'+id).screenshot({path:'preview/'+name+width+'.png'})
  }
  for(const i of [0,1,2,3]){
   await click('.labStart',i)
   await l('.labPage').waitFor()
   assert.equal(await l('.labAnswer').count(),3)
   await click('.labReadouts button',1)
   assert.equal(await l('.labReadouts button').nth(1).getAttribute('aria-pressed'),'true')
   const correct=[[1,2,0],[0,1,2],[1,2,0],[1,0,2]][i]
   for(const answer of correct){await click('.labAnswer',answer);await click('.labFeedback button')}
   assert.match(await l('.labExercise h3').innerText(),/3 \/ 3/)
   await click('.labFinish button',0)
   assert.ok(await l('.courseReader').isVisible())
   await p.keyboard.press('Escape')
  }
  if(width===1920){
   await p.goto(url+'#lab/signal')
   await click('.labReadouts button',2)
   await click('.labAnswer',0)
   assert.match(await l('.labFeedback').innerText(),/再核对/)
   await p.screenshot({path:'preview/experiment1920.png'})
   await click('.backLab')
   await l('.training').waitFor()
  }
  assert.deepEqual(errors,[])
  console.log(width,'课程筛选、4 个内嵌页、4 个项目的三步操作及关联课程通过')
  await p.close()
 }))
} finally {await browser.close()}
