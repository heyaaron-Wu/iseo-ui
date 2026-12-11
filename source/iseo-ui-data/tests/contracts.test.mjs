import test from 'node:test';
import assert from 'node:assert/strict';
import {createComparison} from 'iseo-ui-data/comparison';
import {estimatePayload} from 'iseo-ui-data/estimate';
import {createSeries} from 'iseo-ui-data/series';
import {createGrid} from 'iseo-ui-data/grid';
import {createTaskState} from 'iseo-ui-data/tasks';
import {mountConditionalForm} from 'iseo-ui-data/form';
test('comparison zero values and metric selection',()=>{
 const s=createComparison({metrics:[{id:'x',label:'X',unit:'',digits:1},{id:'y',label:'Y',unit:'',digits:0}],rows:[{id:'a',label:'A',values:{x:0,y:4}}]});
 assert.equal(s.snapshot().rows[0].ratio,0); s.select('y'); assert.equal(s.snapshot().rows[0].ratio,1); s.dispose(); assert.throws(()=>s.select('x'));
});
test('ideal payload result and invalid rate',()=>{
 assert.deepEqual(estimatePayload({bytes:125000,requests:2,rateMbps:1}),{totalBytes:250000,seconds:2});
 assert.throws(()=>estimatePayload({bytes:1,requests:1,rateMbps:0}));
});
test('series includes zero and rejects non-finite points',()=>{
 assert.equal(createSeries({label:'A',points:[{label:'x',value:-2}]}).max,0);
 assert.throws(()=>createSeries({label:'A',points:[{label:'x',value:Infinity}]}));
});
test('grid sorts, pages, filters and returns frozen rows',()=>{
 const s=createGrid({columns:[{id:'n',label:'N',kind:'number'}],rows:[{id:'b',cells:{n:2}},{id:'a',cells:{n:1}}],pageSize:1});
 s.sortBy('n');assert.equal(s.snapshot().rows[0].id,'a');s.setPage(1);assert.equal(s.snapshot().rows[0].id,'b');s.setQuery('1');assert.equal(s.snapshot().total,1);assert.equal(s.snapshot().page,0);assert.ok(Object.isFrozen(s.snapshot().rows[0]));s.dispose();
});
test('task transitions and monotonic progress',()=>{
 const s=createTaskState([{id:'a',label:'A'}]);assert.throws(()=>s.setProgress('a',10));s.transition('a','running');s.setProgress('a',40);assert.throws(()=>s.setProgress('a',30));s.transition('a','succeeded');assert.equal(s.snapshot()[0].progress,100);assert.throws(()=>s.transition('a','running'));s.dispose();
});
test('conditional form rejects missing host',()=>{assert.throws(()=>mountConditionalForm(null,{onSubmit(){}}))});
