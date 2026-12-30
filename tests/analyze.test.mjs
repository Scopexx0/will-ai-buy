import test from 'node:test'; import assert from 'node:assert';
import {extractSignals,buildResult,DEMO} from '../lib/analyze.mjs';
test('extracts signals',()=>{const s=extractSignals('<title>Shoes</title><script type="application/ld+json">{"@type":"Product"}</script>$99 free shipping 30-day returns in stock 4.8 reviews','https://x.com/p');assert.equal(s.price,99);assert.equal(s.schema,true);assert.equal(s.returns,true);});
test('demo rival wins most',()=>{const r=buildResult(DEMO.store,DEMO.rival,'shoes');assert.equal(r.personas.length,5);assert.ok(r.winRate<50);assert.ok(r.fixes.length>=2);});
test('good store scores high',()=>{const s=extractSignals('<title>Good</title><script type="application/ld+json">{"@type":"Product"}</script>$49 free shipping returns in stock reviews','https://x.com');assert.ok(buildResult(s,null).store.score>=85);});
