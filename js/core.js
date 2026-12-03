'use strict';
globalThis.Nexo = (() => {
  const keys = new Set();
  const clamp = (x, min, max) => Math.min(max, Math.max(min, x));
  const fmt = x => x.toLocaleString('pt-BR');
  const pct = x => x.toLocaleString('pt-BR', {style:'percent', maximumFractionDigits:1, minimumFractionDigits:1});
  const sup = n => String(n).split('').map(c=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(c)]).join('');
  const scientific = n => {
    const [mantissa,power] = Number(n).toExponential(2).split('e');
    return mantissa.replace('.',',')+' × 10'+sup(Number(power));
  };
  function factorial(n) {
    let product = 1n;
    for (let i = 2n; i <= BigInt(n); i++) product *= i;
    return product;
  }
  function choose(n,k) {
    if (k < 0 || k > n) return 0n;
    let product = 1n;
    for (let i = 1; i <= Math.min(k,n-k); i++) product = product * BigInt(n-i+1) / BigInt(i);
    return product;
  }
  const defaults = {done:0, sector:0, phase:'intro', score:0, tab:0, safe:false, muted:false, volume:75};
  const phases = ['intro','hub','hook','lesson','demo','battle','summary','final'];
  const key = 'nexo-arcade-jornada-v1';
  function restore() {
    let data;
    try { data = JSON.parse(localStorage.getItem(key)); } catch {}
    data = data || {};
    const state = {...defaults};
    for (const [prop,max] of Object.entries({done:3,sector:2,score:3,tab:4})) {
      if (Number.isInteger(data[prop])) state[prop] = clamp(data[prop],0,max);
    }
    if (phases.includes(data.phase)) state.phase = data.phase;
    state.sector = Math.min(state.done,state.sector);
    if (state.phase === 'final' && state.done < 3) state.phase = 'hub';
    state.safe = data.safe === true;
    state.muted = data.muted === true;
    if(Number.isInteger(data.volume))state.volume=clamp(data.volume,1,100);
    return state;
  }
  const state = restore();
  function save() {
    try { localStorage.setItem(key,JSON.stringify(state)); return true; } catch {return false;}
  }
  const frame = {paused:false, speed:1, time:0, update:null, paint:null, modal:false};
  function advance(dt,step=false) {
    if (frame.modal) return;
    frame.time += dt;
    frame.update?.(dt,step);
    frame.paint?.();
  }
  function start() {
    let before;
    function tick(now) {
      const dt = before === undefined ? 0 : clamp((now-before)/1000,0,0.06);
      before = now;
      if (!document.hidden) Nexo.audio.update();
      if (!document.hidden && !frame.paused) advance(dt*frame.speed);
      requestAnimationFrame(tick);
    }
    addEventListener('blur',()=>keys.clear());
    requestAnimationFrame(tick);
  }
  const reduced = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches || false;
  return {keys,clamp,fmt,pct,sup,scientific,choose,factorial,state,save,frame,advance,start,reduced};
})();
