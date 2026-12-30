import { test, expect } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
const server='http://127.0.0.1:41827'
test('actual runtime and historical transition',async({page})=>{
 await page.goto(server);await expect(page.getByTestId('count-pass')).toHaveText('8')
 await expect(page.getByTestId('row-before')).toContainText('UTC+04:30')
 await expect(page.getByTestId('row-after')).toContainText('UTC+03:30')
})
test('stale DST negative control',async({page})=>{
 await page.goto(server);await page.locator('#mode').selectOption('legacy')
 await expect(page.getByTestId('count-fail')).toHaveText('3')
 await expect(page.getByTestId('row-summer23')).toContainText('+60')
})
test('fixed offset catches historical error',async({page})=>{
 await page.goto(server);await page.locator('#mode').selectOption('fixed')
 await expect(page.getByTestId('count-fail')).toHaveText('2')
 await expect(page.getByTestId('row-summer22')).toContainText('UTC+04:30')
})
test('RTL Persian and LTR English accessible labels',async({page})=>{
 await page.goto(server);await expect(page.locator('html')).toHaveAttribute('dir','rtl')
 await page.getByRole('button',{name:'English'}).click();await expect(page.locator('html')).toHaveAttribute('dir','ltr')
 await expect(page.getByRole('heading',{name:'Tehran Offset Audit'})).toBeVisible()
 await expect(page.getByRole('combobox',{name:'Audit mode'})).toBeVisible()
 await page.getByRole('button',{name:'فارسی'}).click();await expect(page.locator('html')).toHaveAttribute('lang','fa')
})
test('download simulation JSON',async({page})=>{
 await page.goto(server);await page.locator('#mode').selectOption('legacy');await page.getByRole('button',{name:'English'}).click()
 const d=page.waitForEvent('download');await page.getByRole('button',{name:'Download JSON report'}).click()
 const download=await d;expect(download.suggestedFilename()).toBe('tehran-offset-audit.json')
 const result=JSON.parse(await readFile((await download.path())!,'utf8'));expect(result.summary.fail).toBe(3);expect(result.simulation).toBe(true)
 expect(result.rows).toHaveLength(8);expect(result.rows.find((x:{id:string})=>x.id==='summer23').deltaMinutes).toBe(60)
})
for(const width of [320,390,1440])test('responsive '+width,async({page})=>{
 await page.setViewportSize({width,height:800});await page.goto(server)
 await expect(page.getByTestId('count-pass')).toHaveText('8')
 const measure=await page.evaluate(()=>({viewport:innerWidth,body:document.documentElement.scrollWidth,table:document.querySelector('.table-scroll')!.scrollWidth,tableClient:document.querySelector('.table-scroll')!.clientWidth}))
 expect(measure.body).toBeLessThanOrEqual(measure.viewport)
 if(width<700)expect(measure.table).toBeGreaterThan(measure.tableClient)
})
test('single HTML offline, no outbound requests',async({page,context})=>{
 await context.setOffline(true);let outgoing:string[]=[];let errors:string[]=[]
 page.on('request',r=>{if(/^https?:/.test(r.url()))outgoing.push(r.url())});page.on('pageerror',e=>errors.push(e.message))
 await page.goto(pathToFileURL(resolve('dist/tehran-offset-audit.html')).href)
 await expect(page.getByTestId('count-pass')).toHaveText('8')
 await page.getByRole('button',{name:'English'}).click();await page.getByRole('combobox',{name:'Audit mode'}).selectOption('legacy');await expect(page.getByTestId('count-fail')).toHaveText('3')
 expect(outgoing).toEqual([]);expect(errors).toEqual([])
})
