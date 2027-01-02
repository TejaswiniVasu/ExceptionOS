import {chromium} from 'playwright-core'
const b=await chromium.launch({channel:'chrome'})
try{const p=await b.newPage({viewport:{width:1500,height:1000}})
await p.goto(new URL('./verification/architecture.html',import.meta.url).href)
await p.evaluate(()=>document.fonts.ready)
console.log(await p.evaluate(()=>[document.querySelector('footer').getBoundingClientRect().bottom,...Array.from(document.querySelectorAll('article'),a=>a.scrollHeight-a.clientHeight)]))
await p.screenshot({path:'verification/exceptionos_architecture.png'})
}finally{await b.close()}
