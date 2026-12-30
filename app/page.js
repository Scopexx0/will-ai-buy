'use client';
import {useState} from 'react';
export default function Home(){
 const [url,setUrl]=useState(''); const [rivalUrl,setRivalUrl]=useState(''); const [query,setQuery]=useState('running shoes under $150');
 const [result,setResult]=useState(null); const [loading,setLoading]=useState(false); const [error,setError]=useState('');
 async function run(demo=false){
  setLoading(true);setError('');
  try{
   const r=await fetch('/api/analyze',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({url,rivalUrl,query,demo})});
   const j=await r.json(); if(!r.ok) throw new Error(j.error||'Failed'); setResult(j);
  }catch(e){setError(e.message)}finally{setLoading(false)}
 }
 function share(){
  if(!result)return;
  const text=`Will AI Buy From You? My store scored ${result.store.score}/100 and won ${result.winRate}% of AI shoppers.`;
  if(navigator.share) navigator.share({title:'Will AI Buy From You?',text,url:location.href});
  else navigator.clipboard.writeText(text+' '+location.href);
 }
 return <main className="wrap">
  <span className="badge">🤖 AI shoppers are already choosing winners</span>
  <h1>Will AI <span>buy from you?</span></h1>
  <p className="sub">Paste a store URL. Five AI shoppers try to buy, compare you to a rival, and explain exactly why they skipped you.</p>
  <section className="card">
   <div className="grid">
    <div><label>Your store / product URL</label><input value={url} onChange={e=>setUrl(e.target.value)} placeholder="https://yourstore.com/products/shoes"/></div>
    <div><label>Rival URL (optional)</label><input value={rivalUrl} onChange={e=>setRivalUrl(e.target.value)} placeholder="https://rival.com/products/shoes"/></div>
    <div><label>What is the shopper looking for?</label><input value={query} onChange={e=>setQuery(e.target.value)}/></div>
   </div>
   <div className="row">
    <button onClick={()=>run(false)} disabled={loading}>{loading?'AI shoppers browsing…':'Run 5 AI shoppers →'}</button>
    <button className="secondary" onClick={()=>run(true)} disabled={loading}>Watch demo score</button>
    {error&&<span className="error">{error}</span>}
   </div>
  </section>
  {result&&<section className="card" aria-live="polite">
   <div className="score">
    <div><div className="muted">Agent-Ready Score</div><div className="big">{result.store.score}<span style={{fontSize:28}}>/100</span></div></div>
    <div style={{flex:1,minWidth:240}}>
     <strong>{result.store.title}</strong>
     <p className="muted">Won {result.wins}/5 shoppers · {result.winRate}% win rate{result.rival?` vs rival ${result.rival.score}/100`:''}</p>
     <div className="bar"><i style={{width:result.store.score+'%'}}/></div>
     <p className="muted">Price {result.store.price?`$${result.store.price}`:'not found'} · Shipping {result.store.shipping?'✓':'✗'} · Returns {result.store.returns?'✓':'✗'} · Reviews {result.store.reviews?'✓':'✗'} · Schema {result.store.schema?'✓':'✗'}</p>
    </div>
    <button className="secondary" onClick={share}>Share score</button>
   </div>
   {result.llmNote&&<p>{result.llmNote}</p>}
   <div className="personas">
    {result.personas.map(p=><article key={p.id} className={`persona ${p.pick==='you'?'win':'lose'}`}>
     <div style={{fontSize:30}}>{p.emoji}</div><strong>{p.name}</strong>
     <p><span className="pill">{p.pick==='you'?'BOUGHT FROM YOU':'PICKED RIVAL'}</span></p>
     <p className="muted">{p.yourScore} vs {p.rivalScore}</p><p>{p.reason}</p>
    </article>)}
   </div>
   <h2>Fix these first</h2>
   {result.fixes.map((f,i)=><div className="fix" key={i}><strong>{f.impact}:</strong> {f.fix}</div>)}
   <p className="muted">{result.disclaimer}</p>
  </section>}
  <footer>Built by Jeronimo Augurusa Franco · Free score, paid audits coming soon.</footer>
 </main>
}
