import test from 'node:test';
import assert from 'node:assert/strict';
import {validateLayout} from 'iseo-ui-composition/layout';
import {createIcon,iconNames} from 'iseo-ui-composition/icons';

const model = (blocks) => ({schema:1,title:'Settings',sections:[{title:'Display',blocks}]});
const slider = {type:'range',id:'width',label:'Width',min:0,max:20,step:2,value:8};
test('valid input produces immutable normalized data', () => {
  const result=validateLayout(model([slider,{type:'metric',label:'Width',source:'width'}]));
  assert.equal(result.sections[0].blocks[0].value,8);
  assert.ok(Object.isFrozen(result.sections[0].blocks[0]));
  assert.equal(result.sections[0].blocks[1].suffix,'');
});
test('validation rejects off-step values, duplicates and absent references', () => {
  assert.throws(()=>validateLayout(model([{...slider,value:9}])));
  assert.throws(()=>validateLayout(model([slider,slider])));
  assert.throws(()=>validateLayout(model([{type:'metric',label:'Missing',source:'absent'}])));
});
test('SVG factory preserves names, accessibility and options', () => {
  const doc={createElementNS(ns,tag){return {ns,tag,attrs:{},children:[],setAttribute(k,v){this.attrs[k]=v},append(v){this.children.push(v)}}}};
  assert.equal(new Set(iconNames).size,20);
  const svg=createIcon(doc,'check',{size:32,label:'Done'});
  assert.equal(svg.attrs.width,'32');
  assert.equal(svg.attrs['aria-label'],'Done');
  assert.equal(createIcon(doc,'menu').attrs['aria-hidden'],'true');
  assert.throws(()=>createIcon(doc,'check',{size:2}));
});
