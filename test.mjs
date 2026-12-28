import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
const browser=await chromium.launch({channel:'chrome',headless:true})
let run=async width=>{
const p=await browser.newPage({viewport:{width,height:width===1920?1080:900}})
p.on('pageerror',e=>console.log(e.message))
p.setDefaultTimeout(3500)
await p.goto(pathToFileURL('航海技术专业群-V4.html').href)
await p.waitForTimeout(1300)
console.log(width,await p.evaluate(()=>[document.body.scrollWidth,...[...document.querySelectorAll('img')].map(x=>x.naturalWidth),...[...document.querySelectorAll('button,h1')].filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>e.innerText)]))
if([1440,1920,390,1024,1280].includes(width)){
await p.screenshot({path:'preview/hero'+width+'.png'})
await p.screenshot({path:'preview/full'+width+'.png',fullPage:true})
}
if([1440,390].includes(width)){
await p.addStyleTag({content:'header,.float{visibility:hidden!important}'})
for(let i=1;i<6;i++)await p.locator('#s'+i).screenshot({path:'preview/s'+width+'-'+i+'.png'})
}
await p.close()
}
await Promise.all(process.argv.slice(2).map(Number).map(run))
await browser.close()
