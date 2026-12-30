export const PERSONAS=[
 {id:'bargain',name:'Bargain Hunter',emoji:'💸',weights:{price:.35,shipping:.25,returns:.1,stock:.1,reviews:.1,schema:.1}},
 {id:'urgent',name:'Need It Friday',emoji:'⏰',weights:{price:.1,shipping:.35,returns:.05,stock:.3,reviews:.1,schema:.1}},
 {id:'cautious',name:'Returns-First Buyer',emoji:'🛡️',weights:{price:.1,shipping:.1,returns:.35,stock:.1,reviews:.25,schema:.1}},
 {id:'researcher',name:'Spec Researcher',emoji:'🔍',weights:{price:.15,shipping:.1,returns:.1,stock:.1,reviews:.25,schema:.3}},
 {id:'agent',name:'AI Shopping Agent',emoji:'🤖',weights:{price:.2,shipping:.2,returns:.15,stock:.15,reviews:.1,schema:.2}},
];
const has=(t,...ws)=>ws.some(w=>t.includes(w));
export function extractSignals(html='',url=''){
 const text=html.replace(/<script[\s\S]*?<\/script>/gi,' ').replace(/<style[\s\S]*?<\/style>/gi,' ').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').toLowerCase();
 const title=(html.match(/<title[^>]*>([^<]+)/i)?.[1]||new URL(url||'https://example.com').hostname).trim();
 const priceMatch=text.match(/\$\s?(\d{1,4}(?:,\d{3})*(?:\.\d{2})?)/);
 const schema=/application\/ld\+json|schema\.org\/product|\"@type\"\s*:\s*\"product\"/i.test(html);
 const signals={
  title:title.slice(0,120), url,
  price:priceMatch?Number(priceMatch[1].replace(',','')):null,
  shipping:has(text,'free shipping','shipping','delivery','arrives','ships in'),
  freeShipping:has(text,'free shipping'),
  returns:has(text,'returns','return policy','money-back','money back','30-day','60-day','90-day'),
  stock:has(text,'in stock','add to cart','buy now','available'),
  outOfStock:has(text,'out of stock','sold out'),
  reviews:has(text,'reviews','★','rating','rated'),
  schema,
  description:text.length>800,
 };
 signals.scores={
  price:signals.price? (signals.price<50?95:signals.price<120?85:signals.price<250?70:55):25,
  shipping:signals.freeShipping?100:signals.shipping?65:10,
  returns:signals.returns?90:10,
  stock:signals.outOfStock?0:signals.stock?90:35,
  reviews:signals.reviews?85:20,
  schema:signals.schema?100:15,
 };
 return signals;
}
export function scoreStore(signals){
 const vals=Object.values(signals.scores); return Math.round(vals.reduce((a,b)=>a+b,0)/vals.length);
}
export function simulate(store,rival){
 const personas=PERSONAS.map(p=>{
  const calc=s=>Object.entries(p.weights).reduce((sum,[k,w])=>sum+s.scores[k]*w,0);
  const a=calc(store), b=rival?calc(rival):55;
  const pick=a>=b?'you':'rival';
  const weakest=Object.entries(store.scores).sort((x,y)=>x[1]-y[1])[0][0];
  const reasons={price:'price was hard to find or compare',shipping:'shipping cost/timing was unclear',returns:'returns policy was missing',stock:'stock/buy signal was weak',reviews:'no reviews to trust',schema:'no structured product data for agents'};
  return {...p,pick,yourScore:Math.round(a),rivalScore:Math.round(b),reason:pick==='you'?`Clear ${Object.entries(store.scores).sort((x,y)=>y[1]-x[1])[0][0]} signal won me over.`:`I skipped you: ${reasons[weakest]}.`};
 });
 const wins=personas.filter(p=>p.pick==='you').length;
 return {personas,wins,winRate:Math.round(wins/personas.length*100)};
}
export function fixesFor(s){
 const f=[];
 if(!s.schema)f.push({impact:'High',fix:'Add Product JSON-LD schema (price, availability, reviews) so AI agents can parse you.'});
 if(!s.shipping)f.push({impact:'High',fix:'Show shipping cost and delivery date above the fold.'});
 if(!s.returns)f.push({impact:'High',fix:'Put a plain-English returns window (e.g. 30-day free returns) on the product page.'});
 if(!s.price)f.push({impact:'High',fix:'Expose a machine-readable price, not only in images or checkout.'});
 if(!s.reviews)f.push({impact:'Medium',fix:'Surface review count and average rating near the title.'});
 if(s.outOfStock||!s.stock)f.push({impact:'Medium',fix:'Show live stock / Add to Cart state clearly.'});
 if(!f.length)f.push({impact:'Low',fix:'You are agent-ready. Monitor rivals weekly and keep schema fresh.'});
 return f;
}
export const DEMO={
 store:{title:'Demo Store — Trail Runner',url:'https://demo.example.com/shoes',price:129,shipping:true,freeShipping:false,returns:false,stock:true,outOfStock:false,reviews:false,schema:false,description:true,scores:{price:70,shipping:65,returns:10,stock:90,reviews:20,schema:15}},
 rival:{title:'Rival Store — Trail Runner',url:'https://rival.example.com/shoes',price:119,shipping:true,freeShipping:true,returns:true,stock:true,outOfStock:false,reviews:true,schema:true,description:true,scores:{price:85,shipping:100,returns:90,stock:90,reviews:85,schema:100}},
};
export function buildResult(store,rival,query=''){
 const sim=simulate(store,rival);
 return {query,store:{...store,score:scoreStore(store)},rival:rival?{...rival,score:scoreStore(rival)}:null,...sim,fixes:fixesFor(store),disclaimer:'Simulation with transparent heuristics, not real ChatGPT/Gemini behavior.'};
}
