import {DatabaseSync} from 'node:sqlite'
import {randomUUID} from 'node:crypto'
import {mkdirSync} from 'node:fs'
import content from './content.json' with {type:'json'}

export function inbox(){
  const dir=new URL('../data/inbox/',import.meta.url)
  mkdirSync(dir,{recursive:true})
  const db=new DatabaseSync(process.env.MF_DB || new URL('requests.sqlite',dir))
  db.exec('CREATE TABLE IF NOT EXISTS requests (reference TEXT PRIMARY KEY, created TEXT DEFAULT CURRENT_TIMESTAMP, kind TEXT, details TEXT)')
  return db
}

function validate(data){
  if(!['booking','contact'].includes(data?.kind))return 'Choose a valid enquiry type.'
  const booking=data.kind==='booking'
  const fields=['Name','Email','Phone',...(booking?['Company name','Event type','Preferred date','Preferred time','Number of guests']:['Message'])]
  if(fields.some(k=>!data[k]))return 'Complete all required fields.'
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.Email))return 'Check your email address.'
  if(!/^[+\d\s().-]+$/.test(data.Phone)||!(/^(\d){7,15}$/).test(data.Phone.replace(/\D/g,'')))return 'Enter a phone number with 7 to 15 digits.'
  if(!booking)return
  if(!content.concepts.some(c=>c.name===data['Event type']))return 'Choose an event concept.'
  const day=data['Preferred date'],time=data['Preferred time']
  const date=new Date(day+'T'+time+'Z')
  const now=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Copenhagen',dateStyle:'short',timeStyle:'short'}).format(new Date())
  if(!/^\d{4}-\d\d-\d\d$/.test(day)||!/^\d\d:\d\d$/.test(time)||!Number.isFinite(+date)||date.toISOString().slice(0,16)!==day+'T'+time||day+' '+time<=now)return 'Choose a future date and time in Copenhagen.'
  if(!/^[1-9]\d{0,6}$/.test(data['Number of guests']))return 'Check the number of guests.'
  if(!/^\d{0,10}$/.test(data['Budget in DKK (optional)']||''))return 'Enter a whole amount in DKK.'
}

let db
const limits=new Map()
export async function enquiries(req,res){
  function send(status,body){
    res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'})
    res.end(JSON.stringify(body))
  }
  if(req.method!=='POST')return send(405,{error:'Use POST.'})
  if(req.headers['content-type']?.split(';')[0]!=='application/json')return send(415,{error:'Expected JSON.'})
  try{
    if(req.headers.origin && new URL(req.headers.origin).host!==req.headers.host)return send(403,{error:'Invalid origin.'})
    const ip=req.socket.remoteAddress,now=Date.now()
    for(const [key,value] of limits)if(value.until<=now)limits.delete(key)
    if(!limits.has(ip))limits.set(ip,{count:0,until:now+60000})
    if(++limits.get(ip).count>12)return send(429,{error:'Please wait a minute and try again.'})
    let size=0,chunks=[]
    for await(const part of req){
      size+=part.length
      if(size>24000)return send(413,{error:'Please shorten your message.'})
      chunks.push(part)
    }
    const input=JSON.parse(Buffer.concat(chunks).toString())
    const entries=Object.entries(input||{})
    if(entries.some(([key,v])=>typeof v!=='string'||v.length>(key==='Message'?3000:180)))return send(400,{error:'Check field lengths.'})
    const data=Object.fromEntries(entries.map(([k,v])=>[k,v.trim()]))
    const error=validate(data)
    if(error)return send(400,{error})
    const reference='MF-'+randomUUID().slice(0,13).toUpperCase()
    db??=inbox()
    db.prepare('INSERT INTO requests(reference,kind,details) VALUES(?,?,?)').run(reference,data.kind,JSON.stringify(data))
    send(201,{reference})
  }catch(e){
    if(e instanceof SyntaxError)return send(400,{error:'Invalid request.'})
    send(500,{error:'Unable to save your enquiry. Please contact us by email.'})
  }
}
