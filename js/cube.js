'use strict';
Nexo.cube=(()=>{
  const colors=['#ff805f','#ffbc63','#f5edbd','#f4d054','#67dfb2','#609ce9'];
  const faces={R:[0,1],L:[0,-1],U:[1,1],D:[1,-1],F:[2,1],B:[2,-1]};
  function rotate(v,axis,angle) {
    const out=[...v],a=(axis+1)%3,b=(axis+2)%3;
    out[a]=v[a]*Math.cos(angle)-v[b]*Math.sin(angle);
    out[b]=v[a]*Math.sin(angle)+v[b]*Math.cos(angle);
    return out;
  }
  const exact=(v,axis,angle)=>rotate(v,axis,angle).map(n=>Math.round(n)||0);
  class Cube {
    constructor() {
      this.parts=[];
      for(let x=-1;x<=1;x++)for(let y=-1;y<=1;y++)for(let z=-1;z<=1;z++){
        const pos=[x,y,z],stickers=[];
        Object.values(faces).forEach(([axis,side],i)=>{
          if(pos[axis]!==side)return;
          const normal=[0,0,0];normal[axis]=side;stickers.push({normal,color:colors[i]});
        });
        if(stickers.length)this.parts.push({pos,home:[...pos],stickers});
      }
    }
    move(token) {
      const [axis,side]=faces[token[0]], angle=turnAngle(token);
      for(const p of this.parts)if(p.pos[axis]===side){
        p.pos=exact(p.pos,axis,angle);
        for(const s of p.stickers)s.normal=exact(s.normal,axis,angle);
      }
    }
    signature(){
      return this.parts.map(p=>p.pos.join('')+p.stickers.map(s=>s.normal.join('')).join('/')).join('|');
    }
    parity(n) {
      const parts=this.parts.filter(p=>p.stickers.length===n);
      const slots=parts.map(p=>p.home.join(','));
      const perm=parts.map(p=>slots.indexOf(p.pos.join(',')));
      let inversions=0;
      for(let i=0;i<perm.length;i++)for(let j=i+1;j<perm.length;j++)if(perm[i]>perm[j])inversions++;
      return inversions%2;
    }
  }
  const turnAngle=t=>-faces[t[0]][1]*(t.endsWith("'")?-1:t.endsWith('2')?2:1)*Math.PI/2;
  const inverse=t=>t.endsWith('2')?t:t.endsWith("'")?t[0]:t+"'";
  const model=new Cube(),corners=model.parts.filter(p=>p.stickers.length===3).length,edges=model.parts.filter(p=>p.stickers.length===2).length;
  // O último canto e a última aresta têm orientação determinada. As duas permutações precisam ter a mesma paridade.
  const states=Nexo.factorial(corners)*3n**BigInt(corners-1)*Nexo.factorial(edges)*2n**BigInt(edges-1)/2n;
  function order(moves) {
    const cube=new Cube(),start=cube.signature();let n=0;
    do {moves.forEach(t=>cube.move(t)); n++;}while(cube.signature()!==start);
    return n;
  }
  const cycle=order(['R','U']), diameter=20;
  const tabs=['Faces','Ciclo RU','Comutador'];
  const whys=[
    ['Uma peça guarda sua casa e a direção de cada adesivo. Arraste o cubo para enxergar outras faces.','Cada quarto de volta faz um ciclo de quatro cantos e outro de quatro arestas. Ambos trocam de paridade juntos.','Uma troca isolada deixaria uma paridade par e a outra ímpar. Giros de faces preservam a igualdade.'],
    ['Comece com todas as peças em casa. Aplique R e depois U, sempre nessa ordem.','Após cada par, compare as posições e as orientações de todas as peças com o estado inicial.','O primeiro reencontro acontece no par '+Nexo.fmt(cycle)+'. A ordem da sequência é a duração desse ciclo.'],
    ["Faça A = R e B = U. Em seguida, desfaça A e desfaça B, nessa ordem.","A faixa que B deslocou já mudou de lugar quando A volta. Por isso alguns efeitos sobrevivem.","Compare as peças em casa antes e depois. O comutador concentra a mudança nas partes em que os movimentos interferem."]
  ];
  function create(tab,host) {
    const cube=new Cube(),history=[],queue=[];
    let turn=null,yaw=-.52,pitch=.39,modifier='',pairs=0,origin=null;
    const actions=document.createElement('div');actions.className='tool-row';host.append(actions);
    const info=document.createElement('p');info.className='readout';host.append(info);
    function status() {
      const p=cube.parity(3)?'ímpar':'par',q=cube.parity(2)?'ímpar':'par';
      const restored=cube.parts.filter(part=>part.stickers.length>1 && part.pos.every((v,i)=>v===part.home[i]) &&
        part.stickers.every(s=>{const [a,d]=Object.values(faces)[colors.indexOf(s.color)];return s.normal[a]===d;})).length;
      info.textContent=(tab===1?'Pares RU · '+pairs+' / '+cycle:tab===2?'Peças em casa · '+restored+' / '+(corners+edges):'Último giro · '+(history.at(-1)||'nenhum'))+'   |   Cantos '+p+' · arestas '+q;
    }
    function add(label,fn){actions.append(Nexo.ui.button(label,fn,'mini'));}
    function enqueue(tokens,reset=false){
      if(turn || queue.length)return;
      if(reset){const fresh=new Cube();cube.parts=fresh.parts;history.length=0;pairs=0;status();}
      queue.push(...tokens);
    }
    if(tab===0){
      const select=document.createElement('select');select.setAttribute('aria-label','Tipo de giro');
      [['','¼ de volta'],["'",'Inverso (′)'],['2','Meia-volta']].forEach(([v,l])=>select.add(new Option(l,v)));
      select.onchange=()=>modifier=select.value;actions.append(select);
      Object.keys(faces).forEach(f=>add(f,()=>enqueue([f+modifier])));
      add('Embaralhar',()=>enqueue(Array.from({length:9},()=>Object.keys(faces)[Math.floor(Math.random()*6)])));
      add('Desfazer',()=>{if(!turn && !queue.length && history.length)queue.push({token:inverse(history.pop()),undo:true});});
    }else if(tab===1){
      add('Aplicar R U',()=>enqueue(['R','U']));
      add('Percorrer ciclo',()=>enqueue(Array.from({length:cycle},()=>['R','U']).flat(),true));
    }else add("Aplicar R U R′ U′",()=>enqueue(['R','U',"R'","U'"]));
    add('Reiniciar cubo',()=>{turn=null;queue.length=0;enqueue([],true);});status();
    function tick(dt,step) {
      if(!turn && queue.length){
        const command=queue.shift(),token=command.token||command;
        turn={token,undo:!!command.undo,elapsed:0};
      }
      if(!turn)return;
      turn.elapsed+=step?1:dt;
      if(turn.elapsed>=(Nexo.reduced?.07:.32)){
        cube.move(turn.token);
        if(!turn.undo)history.push(turn.token);
        if(tab===1 && turn.token==='U')pairs=pairs%cycle+1;
        turn=null;status();
      }
    }
    function draw(ctx) {
      const polys=[];
      const project=v=>rotate(rotate(v,1,yaw),0,pitch);
      const progress=turn?Nexo.clamp(turn.elapsed/(Nexo.reduced?.07:.32),0,1):0;
      const eased=progress*progress*(3-2*progress);
      for(const part of cube.parts)for(const sticker of part.stickers){
        const n=sticker.normal,axis=n.findIndex(v=>v!==0);
        const moving=turn && part.pos[faces[turn.token[0]][0]]===faces[turn.token[0]][1];
        const transform=v=>project(moving?rotate(v,faces[turn.token[0]][0],turnAngle(turn.token)*eased):v);
        if(transform(n)[2]<=.01)continue;
        const verts=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>{
          const point=part.pos.map((p,i)=>p+.5*n[i]);
          point[(axis+1)%3]+=u*.49;point[(axis+2)%3]+=v*.49;
          return transform(point);
        });
        polys.push({verts,color:sticker.color,depth:verts.reduce((s,v)=>s+v[2],0)/4});
      }
      polys.sort((a,b)=>a.depth-b.depth);
      for(const p of polys){ctx.beginPath();p.verts.forEach(([x,y],i)=>ctx[i?'lineTo':'moveTo'](320+x*59,222-y*59));ctx.closePath();ctx.fillStyle=p.color;ctx.fill();ctx.lineWidth=3;ctx.strokeStyle='#101626';ctx.stroke();}
    }
    function camera(dx,dy){yaw+=dx;pitch=Nexo.clamp(pitch+dy,-1.5,1.5);}
    return {tick,draw,why:whys[tab],camera,pointer(kind,x,y){if(kind==='down')origin=[x,y];if(kind==='move'&&origin){camera((x-origin[0])*.012,(y-origin[1])*.012);origin=[x,y];}if(kind==='up')origin=null;}};
  }
  return {Cube,states,order,cycle,corners,edges,diameter,create,tabs,whys};
})();
