import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const b=await chromium.launch({channel:'chrome'})
const root='https://tejaswinivasu.github.io/ExceptionOS/'
try{
for(const offline of [false,true]){
const p=await b.newPage({viewport:offline?{width:390,height:844}:{width:1440,height:960}})
if(process.argv.includes('--stage'))await p.route(root+'**',r=>{
let f='docs/'+r.request().url().split(root)[1].split('?')[0]
if(f.endsWith('/'))f+='index.html'
return fs.existsSync(f)?r.fulfill({path:f}):r.abort()})
let n=0
p.on('request',r=>{if(r.url().includes('montbaga.github.io/agent-customs/bridge/action-bridge.html'))n++})
if(offline)await p.route('https://montbaga.github.io/**',r=>r.abort())
await p.goto(root)
await p.getByText('Cross-team check',{exact:true}).click({timeout:12000})
assert.equal(n,0)
await p.getByText('Allow one inspection').click()
const status=p.locator('output[role=status]').filter({hasText:/Network fingerprint|No verified report/})
await status.waitFor({timeout:44000})
let msg=await status.innerText()
console.log(msg,n)
assert.equal(n,1)
assert.match(msg,offline?/No verified report/:/Network fingerprint/)
assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true)
if(!offline)await p.screenshot({path:'reports/peer.png'})
await p.close()
}
}finally{await b.close()}
