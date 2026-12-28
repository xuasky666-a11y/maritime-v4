import {parseFigFile} from "@open-pencil/core/io/formats/fig"
import fs from 'node:fs'
import {createHash} from 'node:crypto'
import {SceneGraph} from '@open-pencil/scene-graph'
const back=await parseFigFile(new Uint8Array(fs.readFileSync('航海技术专业群-V4.fig')).buffer)
const walk=n=>[n,...back.getChildren(n.id).flatMap(walk)]
const nodes=walk(back.getPages()[0])
console.log('read',nodes.length,nodes.filter(n=>n.type==='TEXT').length,nodes.filter(n=>n.fills.some(f=>f.type==='IMAGE')).length,back.images.size)
console.log(nodes.filter(n=>n.type==='TEXT').slice(0,3).map(n=>[n.text,n.fontFamily,n.fontSize,n.letterSpacing]),nodes.filter(n=>n.type==='FRAME').map(n=>n.name))
console.log('missing',nodes.flatMap(n=>n.fills).filter(f=>f.type==='IMAGE'&&!back.images.has(f.imageHash)).length)
let all=nodes.filter(n=>n.type==='TEXT')
console.log('non-integer',all.filter(n=>!Number.isInteger(n.fontSize)).length,'line height',Object.fromEntries([...new Set(all.map(n=>n.lineHeight?.unit+':'+Math.round(n.lineHeight?.value)))].map(k=>[k,all.filter(n=>n.lineHeight?.unit+':'+Math.round(n.lineHeight?.value)===k).length])))
console.log('fonts',Array.from(new Set(all.map(n=>n.fontFamily))))
