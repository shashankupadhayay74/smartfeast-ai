import {spawn} from 'node:child_process'
import {mkdtempSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {setTimeout as wait} from 'node:timers/promises'
import assert from 'node:assert/strict'
const edge=spawn(process.env.EDGE_PATH||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',['--headless','--no-first-run','--disable-gpu','--remote-debugging-port=0','--user-data-dir='+mkdtempSync(join(tmpdir(),'smartfeast-')),'about:blank'],{windowsHide:true})
try{
const port=await new Promise(resolve=>edge.stderr.on('data',d=>{
 const m=String(d).match(/DevTools listening on ws:\/\/127.0.0.1:(\d+)/)
 if(m)resolve(m[1])
}))
const tabs=await (await fetch('http://127.0.0.1:'+port+'/json')).json()
const ws=new WebSocket(tabs.find(t=>t.type==='page').webSocketDebuggerUrl)
await new Promise(r=>ws.onopen=r)
let id=0
function call(method,params={}){
 return new Promise((resolve,reject)=>{
 ws.onmessage=e=>{const r=JSON.parse(e.data);if(r.id===id)r.error?reject(r.error):resolve(r.result)}
 ws.send(JSON.stringify({id:++id,method,params}))})
}
async function run(expression){
 const r=await call('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true})
 if(r.exceptionDetails)throw Error(r.result.description)
 return r.result.value
}
for(const width of [1440,1024,390,320]){
 await call('Emulation.setDeviceMetricsOverride',{width,height:960,deviceScaleFactor:1,mobile:false})
 for(const path of ['/','/our-concepts','/about-us','/gallery','/contact','/book-an-event']){
 await call('Page.navigate',{url:(process.env.TEST_URL||'http://127.0.0.1:5173')+path})
 await wait(600)
 const info=await run(`(async()=>{
 await Promise.all([...document.images].map(i=>{i.loading='eager';return i.decode()}))
 return [location.pathname,document.title,document.body.scrollWidth,document.querySelectorAll('header a').length,document.querySelector('form')?.checkValidity()??null]})()`)
 console.log(width,...info)
 assert.equal(info[0],path);assert.equal(info[3],7);assert(info[2]<=width)
 if(width<800){
   await run("document.querySelector('.menu').click()")
   await wait(100)
   assert(await run("getComputedStyle(document.querySelector('nav')).display==='flex'"))
 }
 if(path==='/gallery')assert(await run("document.querySelector('.gallery button').click();document.querySelector('dialog').open"))
 if(['/contact','/book-an-event'].includes(path))assert.equal(info[4],false)
 if(path==='/gallery'){
   assert(await run("document.querySelector('dialog').close();document.querySelectorAll('.filters button')[2].click();true"))
   await wait(100)
   assert.equal(await run("document.querySelectorAll('.gallery>button').length"),4)
 }
 if(process.env.TEST_URL==='http://127.0.0.1:4186' && info[4]===false){
   await run(`(()=>{
     const form=document.querySelector('form')
     for(const el of form.elements)if(el.name)el.value=({email:'tester@example.com',tel:'+45 00000000',date:'2099-12-10',time:'19:30',number:'40','select-one':'Company parties'})[el.type]||'Test'
     form.requestSubmit()
   })()`)
   await wait(350)
   assert.match(await run("document.querySelector('main').innerText"),/MF-[A-F0-9]+/)
 }
 }
}
ws.close()
}finally{edge.kill()}
