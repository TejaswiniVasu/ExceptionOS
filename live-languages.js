import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {labels} from './web/conversation.js'
const browser=await chromium.launch({channel:'chrome'})
try {
 const p=await browser.newPage({viewport:{width:1440,height:960}})
 await p.goto('https://tejaswinivasu.github.io/ExceptionOS/')
 for(const a of ['tour','yes','investigate','yes','go:Assistant']){
   if(a==='go:Assistant')await p.getByText('Request clarification',{exact:true}).first().waitFor()
   await p.locator('[data-act="'+a+'"]:visible').first().click()
 }
 const panel=p.locator('.caseChat')
 for(const [i,q] of ['What is wrong?','क्या अंतर है?','ಸಮಸ್ಯೆ ಏನು?','என்ன பிரச்சனை?','ఏంటి సమస్య?','फरक काय आहे?','সমস্যা কি?'].entries()){
   const field=panel.locator('input')
   await field.fill(q)
   await field.press('Enter')
   const reply=await panel.locator('[role=log]>div').nth(2*i+1).innerText()
   assert.ok(reply.startsWith(labels[i]),reply)
   assert.match(reply,/2025–26/)
   assert.match(reply,/2024–25/)
   assert.match(reply,/50,00,000/)
   assert.match(reply,/55,00,000/)
   assert.match(reply.split('\n')[1],new RegExp('\\p{Script='+['Latin','Devanagari','Kannada','Tamil','Telugu','Devanagari','Bengali'][i]+'}','u'))
   console.log(reply.split('\n').slice(0,2).join(' '))
   if(i===2)await panel.screenshot({path:'reports/public-chat.png'})
 }
} finally {await browser.close()}
