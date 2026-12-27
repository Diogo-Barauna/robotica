import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {preview} from 'vite'
import {mkdirSync} from 'node:fs'
mkdirSync('.test',{recursive:true})
const server=await preview({preview:{host:'127.0.0.1',port:4194,strictPort:true}})
const browser=await chromium.launch({channel:process.platform==='win32'?'msedge':undefined})
try{
  const page=await browser.newPage({reducedMotion:'reduce'})
  await page.goto('http://127.0.0.1:4194/')
  const button=page.getByRole('button',{name:'Chat da oficina'})
  const dialog=page.getByRole('dialog')
  for(const [width,height] of [[1360,820],[320,568],[390,844]]){
    await page.setViewportSize({width,height})
    const before=await button.boundingBox()
    await page.evaluate(()=>scrollTo(0,innerHeight))
    assert.deepEqual(await button.boundingBox(),before)
    await button.click()
    await dialog.waitFor({timeout:3000})
    const box=await dialog.boundingBox()
    assert(box.x>=0&&box.y>=0&&box.x+box.width<=width&&box.y+box.height<before.y)
    assert(await dialog.locator('input').isDisabled())
    await page.screenshot({path:'.test/chat-'+width+'.jpg'})
    await page.keyboard.press('Escape')
    assert(await dialog.isHidden())
    await button.click()
    await page.getByLabel('Fechar chat').click()
    assert(await dialog.isHidden())
  }
  console.log('OK')
}finally{await browser.close();server.httpServer.close()}
