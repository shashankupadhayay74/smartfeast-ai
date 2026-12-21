import React, {useRef,useState} from 'react'
import {createRoot} from 'react-dom/client'
import data from './content.json'
import './style.css'

const {names,intros,concepts,gallery,history,offer,service,story,process:steps}=data
const paths=['/','/our-concepts','/about-us','/gallery','/contact','/book-an-event']
const current=Math.max(0,paths.indexOf(location.pathname.replace(/\/$/,'')||'/'))
document.title=names[current]+' | SmartFeast AI'
const email='info@smartfeast.example'
function Logo(){
  return <a className="logo" href="/" aria-label="SmartFeast AI home">
    <svg viewBox="0 0 64 64" width="44" aria-hidden="true">
      <path fill="none" stroke="#ffb900" strokeWidth="8" strokeLinecap="round" d="M8 52V26a12 12 0 0 1 24 0v26M32 26a12 12 0 0 1 24 0v26"/>
      <circle fill="#ffb900" cx="32" cy="6" r="4"/>
    </svg>SmartFeast AI</a>
}
function Book({children='Book Your Event'}){
  return <a href={paths[5]} className="btn">{children}<span>↗</span></a>
}
function Header(){
  const [open,toggle]=useState(false)
  return <header onKeyDown={e=>{if(e.key==='Escape')toggle(false)}}><div className="wrap row"><Logo/>
    <button className="menu" aria-expanded={open} aria-controls="links" onClick={()=>toggle(!open)}>{open?'Close':'Menu'}</button>
    <nav id="links" className={open?'open':''}>{names.slice(0,5).map((name,i)=>
    <a key={name} href={paths[i]} aria-current={current===i?'page':undefined}>{name}</a>)}</nav><Book>Book an Event</Book></div></header>
}
function Details(){
  return <><a href={'mailto:'+email}>{email}</a><a href="tel:+4511111111">+45 11 11 11 11</a></>
}
function Footer(){
  return <>
    {current!==5&&<section className="invite"><div className="wrap row"><h2>Let’s plan your event.</h2><Book/></div></section>}
    <footer><div className="wrap"><div className="row">
      <div><Logo/><p>SmartFeast AI<br/>ABC 20, 2000</p></div>
      <div><small>Explore</small>{[1,2,3].map(i=><a key={i} href={paths[i]}>{names[i]}</a>)}</div>
      <div><small>Contact</small><Details/></div>
    </div><div className="row legal">© SmartFeast AI<span>www.smartfeast.example</span></div></div></footer>
  </>
}
function Photo({id,alt='',...props}){
  return <img src={'/photos/'+id+'.jpg'} alt={alt} loading="lazy" {...props}/>
}
function Intro(){
  const [tag,title,body]=intros[current]
  return <section className="wrap row intro"><div><small>{tag}</small><h1>{title}</h1></div><p>{body}</p></section>
}
function Cards({items=concepts}){
  return <div className="wrap cards">{items.map(({id,name,tag,description})=>
    <article key={id}><Photo id={id}/><small>{tag}</small><h3><a href={paths[5]+"?concept="+id}>{name} <span aria-hidden="true">&nearr;</span></a></h3><p>{description}</p></article>)}</div>
}
function Home(){
  const [tag,,,body,link]=intros[0]
  return <>
    <section className="wrap split hero">
      <div><small>{tag}</small><h1>Unforgettable<br/>Events.<br/><em>Unmatched Taste.</em></h1>
      <p>{body}</p><div className="actions"><Book/><a href={paths[1]}>{link}</a></div></div>
      <Photo id="food" alt="Dinner service with wine and plated dishes" loading="eager" fetchPriority="high"/>
    </section>
    <div className="wrap row clients"><small>Our clients</small>
      <div><svg width="54" viewBox="0 0 64 64"><path fill="none" stroke="currentColor" strokeWidth="3" d="M8 13Q26 26 54 7C48 36 56 56 34 57Q15 56 8 13ZM18 18L25 52M26 18L32 56M34 16L39 55M42 14L46 48"/></svg><span><small>Embassy of</small>Ireland</span></div>
      <div><svg width="54" viewBox="0 0 60 60"><path fill="currentColor" d="M5 10H59L48 21H5ZM5 27H49L38 38H5ZM5 44H39L28 55H5Z"/></svg>Bancolombia</div>
    </div>
    <section className="band"><div className="wrap split"><Photo id="hands"/><div><small>{history[0]}</small><h2>{history[1]}</h2><p>{history[2]}</p><a href={paths[2]}>{history[3]}</a></div></div></section>
    <section className="wrap offers"><small>{offer[0]}</small><h2>{offer[1]}</h2>
      <div>{[2,4,6,8].map(i=><article key={i}><h4>{offer[i]}</h4><p>{offer[i+1]}</p></article>)}</div>
    </section>
    <div className="wrap row heading"><h2>Event concepts</h2><a href={paths[1]}>View all six concepts →</a></div>
    <Cards items={[concepts[0],concepts[3],concepts[4]]}/>
  </>
}
function Concepts(){
  return <><Cards/><section className="band"><div className="wrap split">
    <div><small>{service[0]}</small><h2>{service[1]}</h2>
    <ul>{[3,5,7,9].map(i=><li key={i}>{service[i]}</li>)}</ul><p>{service[10]}</p></div><Photo id="dinner"/>
  </div></section></>
}
function About(){
  return <><section className="wrap"><Photo id="table" className="wide" alt="Restaurant tables set for dinner"/>
    <div className="split philosophy"><div><small>{story[0]}</small><h2>{story[1]}</h2></div><p>{story[2]}</p></div></section>
    <section className="band"><div className="wrap split"><div><small>{steps[0]}</small><h2>{steps[1]}</h2>
      {[2,5,8].map(i=><article className="step" key={i}><small>{steps[i]}</small><h4>{steps[i+1]}</h4><p>{steps[i+2]}</p></article>)}</div>
      <div className="collage"><Photo id="chef"/><Photo id="dinner"/></div>
    </div></section></>
}
function Gallery(){
  const modal=useRef(null)
  const [index,set]=useState(0)
  const [filter,choose]=useState('All')
  const groups={All:null,Events:['summer','wine','dinner','party'],Food:['food','fire','street','hands']}
  const visible=gallery.filter(item=>!groups[filter]||groups[filter].includes(item.id))
  function move(delta){set(i=>(i+delta+visible.length)%visible.length)}
  return <><div className="wrap filters">{Object.keys(groups).map(k=><button key={k} aria-pressed={filter===k} onClick={()=>{choose(k);set(0)}}>{k}</button>)}</div>
  <div className="wrap gallery">{visible.map(({id,caption},i)=>
    <button key={id} onClick={()=>{set(i);modal.current.showModal()}}><Photo id={id}/>{caption}</button>)}
    <dialog ref={modal} onClick={e=>{if(e.target===e.currentTarget)e.currentTarget.close()}} aria-label="Event photographs" onKeyDown={e=>{if(e.key==='ArrowRight')move(1);if(e.key==='ArrowLeft')move(-1)}}>
      <Photo id={visible[index].id} alt={visible[index].caption}/>
      <div className="row"><button aria-label="Previous image" onClick={()=>move(-1)}>←</button><span aria-live="polite">{index+1} / {visible.length} &middot; {visible[index].caption}</span><button aria-label="Next image" onClick={()=>move(1)}>→</button><button onClick={()=>modal.current.close()}>Close</button></div>
    </dialog>
  </div></>
}
function Field({name,type='text',hint,optional=false,full=false,...rest}){
  return <label className={full?'full':''}>{name}
    <input maxLength={180} required={!optional} name={name} type={type} placeholder={hint} {...rest}/></label>
}
function Enquiry(){
  const book=current===5
  const [status,update]=useState({})
  const date=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Copenhagen'}).format(new Date())
  const concept=concepts.find(c=>c.id===new URLSearchParams(location.search).get('concept'))
  async function prepare(e){
    e.preventDefault()
    if(status.busy)return
    const details=Object.fromEntries(new FormData(e.currentTarget))
    update({busy:true})
    try{
      const response=await fetch('/api/enquiries',{method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({...details,kind:book?'booking':'contact'}),signal:AbortSignal.timeout(15000)})
      const result=await response.json()
      if(response.status===201&&result.reference)update({reference:result.reference})
      else update({error:result.error||'Please try again.'})
    }catch{update({error:'We could not confirm your request. Please contact us by email.'})}
  }
  if(status.reference)return <section className="wrap confirmation" role="status">
    <small>Reference {status.reference}</small><h2>{book?'Quote request received':'Message received'}</h2>
    <p>{book?'Your request is saved. Your event date still needs confirmation.':'Your message is saved in our enquiry inbox.'}</p>
    <a className="btn" href="/">Back to home &rarr;</a></section>
  return <section className={'wrap enquiry '+(book?'booking':'contact')}>
    {!book&&<aside><small>SmartFeast AI</small><h2>Get in touch</h2><Details/><p>ABC 20, 2000</p></aside>}
    <form onSubmit={prepare} aria-busy={!!status.busy}>
      <h3 className="full">{book?'Your details':'Send a message'}</h3>
      <Field name="Name" hint="Your full name" full={!book}/>
      {book&&<Field name="Company name" hint="Your company"/>}
      <Field type="email" name="Email" hint="you@company.dk"/><Field type="tel" name="Phone" hint="+45"/>
      {book&&<>
        <h3 className="full">Your event</h3>
        <label className="full">Event type<select required name="Event type" defaultValue={concept?.name||""}><option disabled value="">Select an event concept</option>{concepts.map(c=><option key={c.id}>{c.name}</option>)}</select></label>
        <Field name="Preferred date" type="date" min={date}/><Field name="Preferred time" type="time"/>
        <Field name="Number of guests" hint="Estimated headcount" type="number" min="1"/>
        <Field name="Budget in DKK (optional)" type="number" min="0" optional hint="Total event budget"/>
      </>}
      <label className="full">{book?'Wishes and comments':'Message'}<textarea maxLength={3000} name="Message" required={!book} placeholder={book?'Tell us about your venue, menu preferences or dietary needs.':'How can we help?'}/></label>
      <div className="full">
        <button disabled={status.busy} className="btn">{status.busy?'Saving...':book?'Get a Quote':'Send Message'}<span>&nearr;</span></button>
        {status.error&&<p role="alert">{status.error} <a href={'mailto:'+email}>{email}</a></p>}
        <p>We save your details to respond to this enquiry.{book?' Times are local to Copenhagen. This does not confirm a booking.':''}</p>
      </div>
    </form>
    {book&&<aside><Photo id="dinner"/><div><small>Pricing</small><h3>Priced per person</h3><p>We’ll work with your budget to plan the menu, venue and service around your guest count.</p><h4>Prefer to talk?</h4><a href="tel:+4511111111">+45 11 11 11 11</a></div></aside>}
  </section>
}
const Page=[Home,Concepts,About,Gallery,Enquiry,Enquiry][current]
createRoot(document.getElementById('root')).render(<><a className="skip" href="#main">Skip to content</a><Header/><main id="main">{current!==0&&<Intro/>}<Page/></main><Footer/></>)
