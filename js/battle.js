'use strict';
Nexo.battle=(()=>{
  const W=640,H=480,box={x:45,y:138,w:550,h:183};
  const heart=['01100110','11111111','11111111','01111110','00111100','00011000'];
  let run=null;
  function begin(sector,onEnd) {
    run={sector,onEnd,t:0,next:0,beat:0,x:320,y:269,hp:3,grace:0,things:[]};
    Nexo.keys.clear();
  }
  function spawn(r) {
    const i=r.beat++;
    if(r.sector===0) {
      const cx=165+(i%3)*145,cy=i%2?267:228;
      for(let j=-1;j<=1;j++)r.things.push({kind:'layer',cx,cy,j,age:0});
    } else if(r.sector===1) {
      const sign=i%2?-1:1;
      const x=i%3===1?Nexo.clamp(r.x-92,60,478):85+(i*83)%360;
      const y=i%3===1?Nexo.clamp(r.y-sign*42,185,316):164+(i%2)*54;
      r.things.push({kind:'knight',x,y,s:sign,age:0});
    } else {
      const top=Nexo.uno.tableCard(), deck=Nexo.uno.deck.filter(c=>c!==top);
      const card=deck[(i*23+6)%deck.length];
      r.things.push({kind:'card',x:74+(i*97)%490,y:box.y,card,danger:Nexo.uno.playable(card,top),age:0});
    }
  }
  function geometry(o) {
    if(o.kind==='layer'){
      const angle=Nexo.clamp((o.age-.65)/1.3,0,1)*Math.PI/2;
      return [o.cx+o.j*43*Math.cos(angle),o.cy+o.j*43*Math.sin(angle)];
    }
    if(o.kind==='knight'){
      const u=Nexo.clamp((o.age-.8)/.9,0,1)*3;
      return [o.x+Math.min(2,u)*46,o.y+Math.max(0,u-2)*42*o.s];
    }
    return [o.x,o.y+o.age*79];
  }
  function tick(dt) {
    const r=run;if(!r)return;
    r.t+=dt;r.grace=Math.max(0,r.grace-dt);
    const k=Nexo.keys,dx=Number(k.has('right'))-Number(k.has('left')),dy=Number(k.has('down'))-Number(k.has('up'));
    const d=Math.hypot(dx,dy)||1;
    r.x=Nexo.clamp(r.x+dx/d*210*dt,box.x+8,box.x+box.w-8);
    r.y=Nexo.clamp(r.y+dy/d*210*dt,box.y+8,box.y+box.h-8);
    if(r.t>=r.next){spawn(r);r.next+=r.sector===2?.57:1.4;}
    for(const o of r.things){
      o.age+=dt;const [x,y]=geometry(o);
      const live=o.kind==='card'?o.danger:o.age>(o.kind==='knight'?.8:.65);
      if(live && !Nexo.state.safe && r.grace===0 && Math.hypot(r.x-x,r.y-y)<13){
        r.hp=Math.max(0,r.hp-1);r.grace=1.25;
      }
    }
    r.things=r.things.filter(o=>o.age<(o.kind==='card'?2.82:2.25));
    if(r.t>=6 || r.hp===0){run=null;Nexo.keys.clear();r.onEnd(r.hp);}
  }
  function draw(ctx){
    const r=run;if(!r)return;
    ctx.fillStyle='#090e18';ctx.fillRect(0,0,W,H);
    Nexo.art.guardian(ctx,r.sector,293,17,54,r.t);
    ctx.strokeStyle='#f0efde';ctx.lineWidth=4;ctx.strokeRect(box.x,box.y,box.w,box.h);
    ctx.save();ctx.beginPath();ctx.rect(box.x+2,box.y+2,box.w-4,box.h-4);ctx.clip();
    for(const o of r.things){
      const [x,y]=geometry(o);
      if(o.kind==='knight'){
        ctx.strokeStyle='#70548d';ctx.lineWidth=3;ctx.setLineDash([5,5]);ctx.beginPath();
        ctx.moveTo(o.x,o.y);ctx.lineTo(o.x+92,o.y);ctx.lineTo(o.x+92,o.y+42*o.s);ctx.stroke();ctx.setLineDash([]);
        Nexo.art?.icon(ctx,1,x-14,y-14,29);
      }else if(o.kind==='layer'){
        ctx.fillStyle=o.age<.65?'#28534e':'#69dfbd';ctx.fillRect(x-12,y-12,24,24);
        ctx.fillStyle='#162e39';ctx.fillRect(x-7,y-7,14,14);
      }else{
        ctx.fillStyle=o.card.color?.hex||'#ab80e7';ctx.fillRect(x-13,y-17,26,34);
        ctx.strokeStyle=o.danger?'#fff3b8':'#627280';ctx.lineWidth=o.danger?3:1;ctx.strokeRect(x-13,y-17,26,34);
        ctx.fillStyle='#111525';ctx.font='bold 15px monospace';ctx.textAlign='center';ctx.fillText(o.card.short,x,y+5);
      }
    }
    ctx.globalAlpha=r.grace>0?.52:1;
    heart.forEach((row,j)=>[...row].forEach((v,i)=>{if(v==='1'){ctx.fillStyle='#ff657d';ctx.fillRect(r.x-8+i*2,r.y-6+j*2,2,2);}}));
    ctx.restore();ctx.textAlign='center';ctx.font='bold 18px monospace';ctx.fillStyle='#e5eadf';
    ctx.fillText(['Gire com a camada','Siga a pista em L','Observe a carta da mesa'][r.sector],320,95);
    ctx.font='15px monospace';
    ctx.fillText(r.sector===2?'Mesa · '+Nexo.uno.describe(Nexo.uno.tableCard()):'Mova o coração dentro da moldura',320,121);
    ctx.fillText((Nexo.state.safe?'Sem dano':'Fôlego '+r.hp+'/3')+'     '+Math.ceil(Math.max(0,6-r.t))+' s',320,346);
  }
  return {begin,tick,draw,active:()=>!!run,health:()=>run?.hp??3,cancel:()=>{run=null;Nexo.keys.clear();}};
})();
