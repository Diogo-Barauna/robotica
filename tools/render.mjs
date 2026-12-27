import {build} from 'vite'
import {chromium} from 'playwright'
import {writeFile} from 'node:fs/promises'

const bundle=await build({configFile:false,build:{write:false,lib:{entry:'tools/poses.js',name:'Studio',formats:['iife']}}})
const browser=await chromium.launch({channel:process.platform==='win32'?'msedge':undefined,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
  const page=await browser.newPage()
  await page.addScriptTag({content:bundle[0].output[0].code})
  for(const name of ['projeto','oficina','competicao']){
    const url=await page.evaluate(id=>window.Studio.render(id),name)
    await writeFile('public/'+name+'.webp',Buffer.from(url.split(',')[1],'base64'))
  }
}finally{await browser.close()}
