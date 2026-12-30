import {extractSignals,buildResult,DEMO} from '../../../lib/analyze.mjs';
export const runtime='nodejs';
async function fetchStore(url){
 const u=new URL(url);
 if(!['http:','https:'].includes(u.protocol)) throw new Error('Only http/https URLs');
 const res=await fetch(u,{headers:{'user-agent':'WillAIBuy/0.1 (+https://github.com/Scopexx0/will-ai-buy)'},signal:AbortSignal.timeout(10000),redirect:'follow'});
 if(!res.ok) throw new Error(`Fetch failed ${res.status} for ${u.hostname}`);
 const html=(await res.text()).slice(0,800000);
 return extractSignals(html,u.toString());
}
async function llmNote(result){
 const key=process.env.OPENAI_API_KEY; if(!key) return null;
 try{
  const r=await fetch('https://api.openai.com/v1/chat/completions',{method:'POST',headers:{authorization:`Bearer ${key}`,'content-type':'application/json'},body:JSON.stringify({model:process.env.OPENAI_MODEL||'gpt-4o-mini',messages:[{role:'user',content:`In 2 sentences, explain why AI shoppers scored this store ${result.store.score}/100 and win rate ${result.winRate}%. Fixes: ${result.fixes.map(f=>f.fix).join(' ')}`}]}),signal:AbortSignal.timeout(15000)});
  const j=await r.json(); return j.choices?.[0]?.message?.content||null;
 }catch{return null}
}
export async function POST(req){
 try{
  const {url,rivalUrl,query,demo}=await req.json();
  if(demo){const result=buildResult(DEMO.store,DEMO.rival,query||'running shoes under $150'); result.llmNote=await llmNote(result); return Response.json(result);}
  if(!url) return Response.json({error:'Paste a store URL'},{status:400});
  const store=await fetchStore(url);
  const rival=rivalUrl?await fetchStore(rivalUrl):null;
  const result=buildResult(store,rival,query||'');
  result.llmNote=await llmNote(result);
  return Response.json(result);
 }catch(e){return Response.json({error:e.message||'Analysis failed'},{status:400});}
}
