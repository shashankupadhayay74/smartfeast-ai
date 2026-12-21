import {createServer} from 'node:http'
import {readFileSync,readdirSync} from 'node:fs'
import {enquiries} from './api.mjs'

const root=new URL('./dist/',import.meta.url)
const html=readFileSync(new URL('index.html',root))
const pages=['/','/our-concepts','/about-us','/gallery','/contact','/book-an-event']
const types={js:'text/javascript',css:'text/css',jpg:'image/jpeg',svg:'image/svg+xml'}
const assets=new Map()
for(const path of readdirSync(root,{recursive:true})){
  const type=types[path.split('.').pop()]
  if(type)assets.set('/'+path.replaceAll('\\','/'),{type,file:new URL(path,root)})
}
const port=Number(process.env.PORT||4173)
createServer((req,res)=>{
  const path=req.url.split('?')[0]
  res.setHeader('X-Content-Type-Options','nosniff')
  res.setHeader('Content-Security-Policy',"default-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'")
  if(path==='/api/enquiries')return enquiries(req,res)
  const asset=assets.get(path)
  if(asset){
    res.writeHead(200,{'Content-Type':asset.type})
    return res.end(readFileSync(asset.file))
  }
  if(!pages.includes(path.replace(/\/$/,'')||'/'))return res.writeHead(404).end('Page not found')
  res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'})
  res.end(html)
}).listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+port))
