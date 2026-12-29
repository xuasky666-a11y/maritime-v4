import {readFileSync as read,writeFileSync,readdirSync,statSync} from 'node:fs'
const get=f=>read('dist/'+f,'utf8')
let page=get('index.html').replace(/<script[^>]*src="\.\/([^"]+)"[^>]*><\/script>/,(_,f)=>'<script type="module">'+get(f).replaceAll('</script','<\\/script')+'</script>').replace(/<link[^>]*href="\.\/([^"]+\.css)"[^>]*>/,(_,f)=>'<style>'+get(f)+'</style>')
const mime=f=>f.endsWith('.ico')?'image/x-icon':f.endsWith('.mp4')?'video/mp4':f.endsWith('.png')?'image/png':f.endsWith('.svg')?'image/svg+xml':f.endsWith('.webp')?'image/webp':f.endsWith('.gif')?'image/gif':'image/jpeg'
const files=[]
const walk=dir=>{
 for(const f of readdirSync(dir)){
  const full=dir+'/'+f
  if(statSync(full).isDirectory())walk(full)
  else files.push([full,full.slice('public/'.length)])
 }
}
walk('public')
files.sort((a,b)=>b[1].length-a[1].length)
for(const [full,rel] of files){
 const data=()=>'data:'+mime(rel)+';base64,'+read(full).toString('base64')
 page=page.replaceAll('@'+rel,data)
 if(/\.(png|jpe?g|webp|gif|mp4|ico)$/i.test(rel))page=page.replaceAll('./'+rel,data)
}
// 页签 favicon 在离线单文件中强制内联为 data URI（兼容 Vite 改写的 href 前缀）
const favData='data:image/png;base64,'+read('public/favicon.png').toString('base64')
page=page.replace(/(<link[^>]*rel="icon"[^>]*href=")[^"]*(")/g,'$1'+favData+'$2').replace(/(<link[^>]*rel="shortcut icon"[^>]*href=")[^"]*(")/g,'$1'+favData+'$2')
writeFileSync('航海技术专业群-V4.html',page)
