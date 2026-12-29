import {readFileSync as read,writeFileSync,readdirSync,statSync} from 'node:fs'
const get=f=>read('dist/'+f,'utf8')
let page=get('index.html').replace(/<script[^>]*src="\.\/([^"]+)"[^>]*><\/script>/,(_,f)=>'<script type="module">'+get(f).replaceAll('</script','<\\/script')+'</script>').replace(/<link[^>]*href="\.\/([^"]+\.css)"[^>]*>/,(_,f)=>'<style>'+get(f)+'</style>')
const mime=f=>f.endsWith('.mp4')?'video/mp4':f.endsWith('.png')?'image/png':f.endsWith('.svg')?'image/svg+xml':f.endsWith('.webp')?'image/webp':f.endsWith('.gif')?'image/gif':'image/jpeg'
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
 if(/\.(png|jpe?g|webp|gif|mp4)$/i.test(rel))page=page.replaceAll('./'+rel,data)
}
writeFileSync('航海技术专业群-V4.html',page)
