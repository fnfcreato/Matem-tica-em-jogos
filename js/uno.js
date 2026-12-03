'use strict';
Nexo.uno=(()=>{
  const colors=[{name:'Vermelho',hex:'#f57e74'},{name:'Amarelo',hex:'#f4c866'},{name:'Verde',hex:'#65d5aa'},{name:'Azul',hex:'#7ca8ea'}];
  const symbols=[...Array.from({length:10},(_,i)=>String(i)),'Pular','Inverter','+2'];
  const marks={Pular:'Ø',Inverter:'↺',Curinga:'✦'};
  const deck=[];
  function add(color,symbol){deck.push({id:deck.length,color,symbol,short:marks[symbol]||symbol});}
  for(const color of colors)for(const symbol of symbols){
    add(color,symbol);if(symbol!=='0')add(color,symbol);
  }
  for(let i=0;i<4;i++){add(null,'Curinga');add(null,'+4');}
  const wilds=deck.filter(c=>!c.color).length,handSize=7;
  const hands=Nexo.choose(deck.length,handSize);
  // O complemento conta mãos sem nenhum curinga, sem reposição e sem importar a ordem.
  const wildProbability=1-Number(Nexo.choose(deck.length-wilds,handSize))/Number(hands);
  const playable=(c,top)=>!c.color || c.color===top.color || c.symbol===top.symbol;
  const describe=c=>c.color?c.color.name+' '+c.symbol:c.symbol;
  const odds=top=>{
    const left=deck.filter(c=>c.id!==top.id);
    return {hits:left.filter(c=>playable(c,top)).length,total:left.length};
  };
  let top=deck.find(c=>c.color===colors[0] && c.symbol==='7');
  function sample(rng=Math.random){
    // Fisher-Yates parcial: as primeiras sete posições representam sete cartas físicas distintas.
    const pool=deck.slice();let wild=false;
    for(let i=0;i<handSize;i++){
      const j=i+Math.floor(rng()*(pool.length-i));[pool[i],pool[j]]=[pool[j],pool[i]];
      if(!pool[i].color)wild=true;
    }
    return wild;
  }
  const tabs=['Baralho','Jogáveis','Monte Carlo'];
  const whys=[
    ['Conte um zero, duas cópias de cada número de um a nove e duas cópias de cada ação por cor.','Cada cor reúne '+deck.filter(c=>c.color===colors[0]).length+' cartas. Some os quatro grupos coloridos.','Acrescente os curingas comuns e os +4. As cartas físicas contam separadamente, mesmo com desenhos iguais.'],
    ['Retire a carta da mesa. Todas as cartas restantes têm a mesma chance de sair.','Conte as de mesma cor, as de mesmo símbolo de outras cores e todos os curingas. Os três grupos são disjuntos.','Divida essa soma pelo tamanho da pilha restante. Aqui o +4 é curinga livre, pois a mão do jogador é desconhecida.'],
    ['C(n,k) conta as maneiras de escolher k cartas físicas dentre n, sem ordem e sem reposição.','Divida as mãos sem curinga por todas as mãos. Subtraia essa fração de um para obter a chance de pelo menos um curinga.','A cada ensaio devolva a mão inteira e embaralhe. Pela lei dos grandes números, a frequência tende à probabilidade, com oscilações.']
  ];
  function card(ctx,c,x,y,w,h){
    ctx.fillStyle='#070d17';ctx.fillRect(x+4,y+5,w,h);ctx.fillStyle='#e8e6d3';ctx.fillRect(x,y,w,h);
    ctx.fillStyle=c.color?.hex||'#bc97ea';ctx.fillRect(x+4,y+4,w-8,h-8);
    ctx.fillStyle='#172337';ctx.fillRect(x+9,y+9,w-18,3);ctx.fillRect(x+9,y+h-12,w-18,3);
    ctx.textAlign='center';ctx.font='bold '+Math.floor(w*.39)+'px monospace';ctx.fillText(c.short,x+w/2,y+h*.62);
  }
  function create(tab,host){
    let count=0,total=0,hit=0,elapsed=0,batch=50,history=[];
    const row=document.createElement('div');row.className='tool-row';host.append(row);
    const info=document.createElement('p');info.className='readout';host.append(info);
    function status(){
      if(tab===0)info.textContent=count+' / '+deck.length+' cartas contadas · '+colors.length+' cores + curingas';
      if(tab===1){const o=odds(top);info.textContent=describe(top)+' · '+o.hits+' de '+o.total+' jogáveis · '+Nexo.pct(o.hits/o.total);}
      if(tab===2)info.textContent=Nexo.fmt(hit)+' mãos com curinga / '+Nexo.fmt(total)+' mãos · '+(total?Nexo.pct(hit/total):'sem amostra')+' · teoria '+Nexo.pct(wildProbability);
    }
    function select(label,items,index,change){
      const wrap=document.createElement('label'),sel=document.createElement('select');
      items.forEach((v,i)=>sel.add(new Option(v,i)));sel.selectedIndex=index;
      sel.onchange=()=>{change(sel.selectedIndex);status();};wrap.append(label+' ',sel);row.append(wrap);
    }
    if(tab===0){
      row.append(Nexo.ui.button('Contar de novo',()=>{count=0;elapsed=0;status();},'mini'),Nexo.ui.button('Ver baralho completo',()=>{count=deck.length;status();},'mini'));
    }else if(tab===1){
      select('Cor',colors.map(c=>c.name),colors.indexOf(top.color),i=>{top=deck.find(c=>c.color===colors[i]&&c.symbol===top.symbol);});
      select('Símbolo',symbols,symbols.indexOf(top.symbol),i=>{top=deck.find(c=>c.color===top.color&&c.symbol===symbols[i]);});
    }else{
      const batches=[1,10,50,200];select('Mãos por lote',batches,batches.indexOf(batch),i=>batch=batches[i]);
      row.append(Nexo.ui.button('Nova amostra',()=>{total=0;hit=0;history=[];status();},'mini'));
    }
    status();
    function tick(dt,step){
      elapsed+=dt;
      if(tab===0 && count<deck.length && (step||elapsed>=.09)){elapsed=0;count++;status();}
      if(tab===2 && (step||elapsed>=.35)){elapsed=0;for(let i=0;i<batch;i++){total++;if(sample())hit++;}history.push(hit/total);if(history.length>120)history.shift();status();}
    }
    function label(ctx,s,x,y,color='#dadfdc'){ctx.fillStyle=color;ctx.font='bold 16px monospace';ctx.textAlign='center';ctx.fillText(s,x,y);}
    function draw(ctx){
      if(tab===0){
        const grouped=[...colors,null];
        grouped.forEach((color,i)=>{
          const all=deck.filter(c=>c.color===color),n=all.filter(c=>c.id<count).length,x=64+i*106;
          for(let j=0;j<Math.min(5,Math.ceil(n/5));j++)card(ctx,all[0],x+j*2,148-j*3,73,103);
          if(!n){ctx.strokeStyle='#435568';ctx.strokeRect(x,148,73,103);}
          label(ctx,color?.name||'Curingas',x+36,280);label(ctx,n+' / '+all.length,x+36,306,color?.hex||'#cbabea');
        });
      }else if(tab===1){
        card(ctx,top,95,132,98,147);
        const left=deck.filter(c=>c!==top),groups=[left.filter(c=>c.color===top.color),left.filter(c=>c.color && c.color!==top.color&&c.symbol===top.symbol),left.filter(c=>!c.color)];
        groups.forEach((g,i)=>{
          const y=150+i*54;ctx.fillStyle=['#e38378','#86c6fb','#bd95e9'][i];ctx.fillRect(237,y,g.length*7,11);
          ctx.fillStyle='#e3e8dd';ctx.textAlign='left';ctx.font='15px monospace';ctx.fillText(['Mesma cor','Símbolo em outra cor','Curingas'][i]+' · '+g.length,237,y+31);
        });
        label(ctx,'Carta da mesa',145,309);
      }else{
        const x=86,y=116,w=458,h=173;
        ctx.strokeStyle='#486174';ctx.strokeRect(x,y,w,h);ctx.strokeStyle='#edc36b';ctx.setLineDash([7,5]);
        label(ctx,'100%',x-29,y+6);label(ctx,'0%',x-24,y+h);
        ctx.beginPath();ctx.moveTo(x,y+h*(1-wildProbability));ctx.lineTo(x+w,y+h*(1-wildProbability));ctx.stroke();ctx.setLineDash([]);
        ctx.strokeStyle='#70dfba';ctx.lineWidth=3;ctx.beginPath();history.forEach((p,i)=>{const px=x+i*w/119,py=y+(1-p)*h;if(i===0)ctx.moveTo(px,py);else ctx.lineTo(px,py);});ctx.stroke();ctx.lineWidth=1;
        label(ctx,'Frequência observada',211,321,'#70dfba');label(ctx,'Teoria '+Nexo.pct(wildProbability),450,321,'#edc36b');
      }
    }
    return {draw,tick,why:whys[tab]};
  }
  return {colors,deck,wilds,handSize,hands,wildProbability,playable,odds,describe,sample,tableCard:()=>top,tabs,whys,create};
})();
