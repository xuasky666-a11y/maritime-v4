import {readFileSync as read,writeFileSync,readdirSync} from 'node:fs'
const get=f=>read('dist/'+f,'utf8')
let page=get('index.html').replace(/<script[^>]*src="\.\/([^"]+)"[^>]*><\/script>/,(_,f)=>'<script type="module">'+get(f).replaceAll('</script','<\\/script')+'</script>').replace(/<link[^>]*href="\.\/([^"]+\.css)"[^>]*>/,(_,f)=>'<style>'+get(f)+'</style>')
for(let f of readdirSync('public')) page=page.replaceAll('@'+f,()=> 'data:image/'+(f.endsWith('png')?'png':'jpeg')+';base64,'+read('public/'+f).toString('base64'))
writeFileSync('航海技术专业群-V4.html',page)
