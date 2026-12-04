'use strict';
const assert=require('node:assert/strict');
global.document={getElementById:()=>({classList:{add(){},remove(){}}})};
global.addEventListener=()=>{};
for(const file of ['core','cube','chess','uno','battle'])require('../js/'+file+'.js');
const {cube,chess,uno}=Nexo;
assert.equal(cube.states,43252003274489856000n);
assert.equal(cube.cycle,105);
const model=new cube.Cube(),solved=model.signature();
for(const f of 'RLUDFB'){
  for(let n=0;n<4;n++){model.move(f);assert.equal(model.parity(2),model.parity(3));}
  assert.equal(model.signature(),solved);model.move(f);model.move(f+"'");assert.equal(model.signature(),solved);
  model.move(f+'2');model.move(f+'2');assert.equal(model.signature(),solved);
}
const comm=['R','U',"R'","U'"];
comm.forEach(t=>model.move(t));assert.notEqual(model.signature(),solved);
["U","R","U'","R'"].forEach(t=>model.move(t));assert.equal(model.signature(),solved);
assert.equal(chess.grains(64),18446744073709551615n);
const solutions=chess.queensResult.solutions;
assert.equal(new Set(solutions.map(s=>s.join(','))).size,92);
for(const s of solutions){
  assert.equal(new Set(s).size,8);
  for(let i=0;i<8;i++)for(let j=0;j<i;j++)assert.notEqual(Math.abs(s[i]-s[j]),i-j);
}
for(let start=0;start<64;start++){
  const path=chess.tour(start);assert.equal(path[0],start);assert.equal(new Set(path).size,path.length);
  for(let j=1;j<path.length;j++){
    const a=path[j],b=path[j-1];assert.ok(a>=0 && a<64);
    assert.equal(Math.abs(a%8-b%8)*Math.abs((a>>3)-(b>>3)),2);
  }
}
assert.equal(chess.tour().length,64);
for(const groups of [[[5,6,8],[3,9,7],[7,4,8]],[[0,-1,-2],[3,4,5]],[[1,1],[1,1]]]){
  const m=chess.minimax(groups);assert.equal(m.value,Math.max(...groups.map(g=>Math.min(...g))));
  assert.equal(m.visited+m.cut,1+groups.length+groups.flat().length);
}
assert.equal(Math.floor(Math.log10(35**80)),123);
assert.equal(uno.deck.length,108);assert.equal(new Set(uno.deck.map(c=>c.id)).size,108);
assert.equal(uno.wilds,8);assert.equal(uno.hands,27883218168n);
assert.deepEqual(uno.odds(uno.tableCard()),{hits:38,total:107});
assert.equal(Nexo.pct(38/107),'35,5%');assert.equal(Nexo.pct(uno.wildProbability),'42,6%');
for(const c of uno.deck.filter(c=>c.color))assert.equal(uno.odds(c).hits,c.symbol==='0'?35:38);
let seed=123,hits=0;
const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32);
for(let i=0;i<20000;i++)if(uno.sample(random))hits++;
assert.ok(Math.abs(hits/20000-uno.wildProbability)<.018);
for(let s=0;s<3;s++){
  Nexo.state.safe=true;let finished=false;Nexo.battle.begin(s,Nexo.battle.MAXHP,0,hp=>{assert.equal(hp,Nexo.battle.MAXHP);finished=true;});
  for(let i=0;i<400;i++)Nexo.battle.tick(1/60);
  assert.ok(finished);
}
console.log('OK · cubo, paridades, ciclo RU, rainhas, cavalo, grãos, minimax, cartas e batalhas.');
console.log('Monte Carlo · '+Nexo.fmt(hits)+' de 20.000 · '+Nexo.pct(hits/20000)+' · teoria '+Nexo.pct(uno.wildProbability));
