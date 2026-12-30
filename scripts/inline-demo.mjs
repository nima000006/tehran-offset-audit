import { readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
const dist=resolve('dist')
let html=await readFile(resolve(dist,'index.html'),'utf8')
const js=html.match(/<script type="module"[^>]*src="([^"]+)"[^>]*><\/script>/)
const css=html.match(/<link rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/)
if(!js||!css)throw Error('Vite asset tags not found')
const script=await readFile(resolve(dist,js[1]),'utf8'), style=await readFile(resolve(dist,css[1]),'utf8')
html=html.replace(js[0],()=>'<script type="module">'+script.replace(/<\/script/gi,'<\\/script')+'</script>')
html=html.replace(css[0],()=>'<style>'+style.replace(/<\/style/gi,'<\\/style')+'</style>')
await writeFile(resolve(dist,'tehran-offset-audit.html'),html)
