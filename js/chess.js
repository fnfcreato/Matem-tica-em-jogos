'use strict';
Nexo.chess=(()=>{
  const side=8, cells=side**2;
  const grains=n=>(1n<<BigInt(n))-1n;
  function queens(n=side) {
    const trace=[{cols:[],total:0}],solutions=[];
    const cols=[];
    function search(){
      if(cols.length===n){solutions.push(cols.slice());trace.push({cols:cols.slice(),total:solutions.length,solved:true});return;}
      const row=cols.length;
      for(let col=0;col<n;col++){
        if(cols.some((c,r)=>c===col||Math.abs(c-col)===row-r))continue;
        cols.push(col);trace.push({cols:cols.slice(),total:solutions.length});
        search();cols.pop();trace.push({cols:cols.slice(),total:solutions.length,back:true});
      }
    }
    search();return {trace,solutions};
  }
  const queensResult=queens();
  const moves=[[1,2],[2,1],[2,-1],[1,-2],[-1,-2],[-2,-1],[-2,1],[-1,2]];
  function tour(start=0) {
    const visited=new Set([start]),path=[start];
    function exits(cell){
      const x=cell%side,y=Math.floor(cell/side);
      return moves.map(([dx,dy])=>[x+dx,y+dy]).filter(([a,b])=>a>=0 && a<side && b>=0 && b<side && !visited.has(b*side+a)).map(([a,b])=>b*side+a);
    }
    while(path.length<cells){
      // A casa com menos saídas livres recebe prioridade. Empates seguem a ordem fixa dos deslocamentos.
      const options=exits(path.at(-1)).sort((a,b)=>exits(a).length-exits(b).length);
      if(!options.length)break;
      visited.add(options[0]);path.push(options[0]);
    }
    return path;
  }
  function minimax(groups) {
    let alpha=-Infinity,visited=1,cut=0;
    const events=[{visited,cut,alpha,value:null,g:-1,j:-1,seen:[],pruned:[]}],seen=[],pruned=[];
    function record(g,j,value){events.push({visited,cut,alpha,value,g,j,seen:[...seen],pruned:[...pruned]});}
    groups.forEach((group,g)=>{
      let beta=Infinity;visited++;record(g,-1,null);
      for(let j=0;j<group.length;j++){
        beta=Math.min(beta,group[j]);visited++;seen.push(g+'-'+j);record(g,j,beta);
        if(beta<=alpha){
          // Uma resposta de MIN já é tão ruim para MAX quanto uma alternativa conhecida.
          for(let k=j+1;k<group.length;k++){pruned.push(g+'-'+k);cut++;}
          break;
        }
      }
      alpha=Math.max(alpha,beta);record(g,-1,beta);
    });
    return {value:alpha,visited,cut,events};
  }
  const tabs=['Arroz','Rainhas','Cavalo','Árvore','Minimax'];
  const whys=[
    ['Na primeira casa, coloque um grão. Na seguinte, dobre a quantidade.','Para n casas, a soma S vale 1 + 2 + … + 2ⁿ⁻¹. Dobrar S desloca todos os termos.','Subtraia S de 2S. Os termos do meio se cancelam e sobram 2ⁿ − 1 grãos.'],
    ['Coloque uma rainha por linha, evitando as colunas e diagonais ocupadas.','Quando faltar uma casa segura, retire a última rainha e tente a coluna seguinte.','Cada configuração completa entra na contagem uma vez. A busca encontrou '+queensResult.solutions.length+' soluções, incluindo rotações e reflexos.'],
    ['Escolha uma casa inicial. O cavalo avança duas casas em um eixo e uma no outro.','Para cada destino livre, conte as saídas que continuariam livres. Prefira o destino com menos saídas.','Essa é a heurística de Warnsdorff. Empates alteram o trajeto e algumas escolhas podem acabar em um beco sem saída.'],
    ['Escolha um fator médio b e uma profundidade d em meios-lances.','Cada camada multiplica a quantidade de caminhos por b. A camada d tem bᵈ caminhos no modelo regular.','A árvore real tem quantidades diferentes de lances legais. A estimativa clássica de Shannon fica na escala de 10¹²⁰.'],
    ['Na raiz, MAX escolhe o maior ganho. Em cada grupo, MIN pode impor o menor valor.','Depois do primeiro grupo, alfa guarda o ganho que MAX já consegue. Beta é o menor valor visto no grupo atual.','Quando beta ≤ alfa, as folhas restantes do grupo podem ser puladas. Observe o contador de cortes ao avançar.']
  ];
  const notation=(b,d)=>Nexo.scientific(b**d);
  const grid={x:214,y:89,s:26};
  function create(tab,host) {
    let pos=0,elapsed=0,path=tour(),branch=35,depth=80,groups=[[5,6,8],[3,9,7],[7,4,8]],tree=minimax(groups);
    const line=document.createElement('div');line.className='tool-row';host.append(line);
    const info=document.createElement('p');info.className='readout';host.append(info);
    const length=()=>[cells,queensResult.trace.length-1,path.length-1,depth,tree.events.length-1][tab];
    function status(){
      if(tab===0){
        info.textContent='Casa '+pos+' · Nesta casa '+Nexo.fmt(pos?1n<<BigInt(pos-1):0n)+' · Soma '+Nexo.fmt(grains(pos));
        const control=line.querySelector('input');
        if(control){control.value=pos;control.nextElementSibling.textContent=pos;}
      }
      if(tab===1){const e=queensResult.trace[pos];info.textContent=(e.solved?'Solução completa':e.back?'Recuo da busca':'Busca por linha')+' · '+e.cols.length+' rainhas · '+e.total+' / '+queensResult.solutions.length+' soluções';}
      if(tab===2)info.textContent='Casas visitadas · '+(pos+1)+' / '+cells+(pos===length()?(path.length===cells?' · Passeio completo':' · Sem saída livre'):'');
      if(tab===3)info.textContent=branch+'^'+pos+' ≈ '+notation(branch,pos)+' caminhos · alvo '+branch+'^'+depth+' ≈ '+notation(branch,depth);
      if(tab===4){const e=tree.events[pos];info.textContent='Alfa '+(isFinite(e.alpha)?e.alpha:'−∞')+' · Beta '+(e.value??'∞')+' · Visitados '+e.visited+' · Cortados '+e.cut;}
    }
    const add=(label,fn)=>line.append(Nexo.ui.button(label,fn,'mini'));
    function set(n){pos=Nexo.clamp(n,0,length());elapsed=0;status();}
    function range(label,min,max,value,change){
      const wrap=document.createElement('label'),input=document.createElement('input'),v=document.createElement('span');
      input.type='range';input.min=min;input.max=max;input.value=value;
      input.oninput=()=>{v.textContent=input.value;change(Number(input.value));};
      v.textContent=value;wrap.append(label+' ',input,' ',v);line.append(wrap);
    }
    if(tab===0)range('Ir à casa',0,cells,0,n=>set(n));
    if(tab===1)add('Próxima solução',()=>{const next=queensResult.trace.findIndex((e,i)=>i>pos&&e.solved);set(next<0?queensResult.trace.findIndex(e=>e.solved):next);});
    if(tab===2)range('Casa inicial',1,cells,1,n=>{path=tour(n-1);set(0);});
    if(tab===3){range('Ramificação',2,40,branch,n=>{branch=n;set(0);});range('Profundidade',1,80,depth,n=>{depth=n;set(0);});}
    if(tab===4)add('Inverter a ordem',()=>{groups=groups.map(g=>g.slice().reverse());tree=minimax(groups);set(0);});
    add('Recomeçar',()=>set(0));add('Ver resultado',()=>set(length()));status();
    function tick(dt,step){
      if(pos>=length())return;
      elapsed+=dt;
      const interval=[.55,.13,.52,.23,1.1][tab];
      if(step || elapsed>=interval)set(pos+1);
    }
    function label(ctx,value,x,y,color='#eae9d8',font='bold 16px monospace'){
      ctx.fillStyle=color;ctx.textAlign='center';ctx.font=font;ctx.fillText(value,x,y);
    }
    function draw(ctx){
      if(tab<3){
        const e=tab===1?queensResult.trace[pos]:null,s=grid.s;
        for(let i=0;i<cells;i++){
          const col=i%side,row=Math.floor(i/side),x=grid.x+col*s,y=grid.y+row*s;
          ctx.fillStyle=(row+col)%2?'#344456':'#84989a';ctx.fillRect(x,y,s,s);
          if(tab===0 && i<pos){
            ctx.fillStyle='#263444';ctx.fillRect(x+1,y+1,s-2,s-2);
            ctx.fillStyle=i===pos-1?'#ffe299':'#ddd1a4';
            if(i<4){for(let g=0;g<2**i;g++)ctx.fillRect(x+3+(g%4)*5,y+7+Math.floor(g/4)*7,4,3);}
            else{ctx.font='bold 12px monospace';ctx.textAlign='center';ctx.fillText('2'+Nexo.sup(i),x+s/2,y+17);}
          }
          if(tab===1 && e.cols[row]===col){Nexo.art.piece(ctx,'crown',x+2,y+2,s-4);}
          if(tab===2 && path.slice(0,pos+1).includes(i)){
            ctx.fillStyle='#40c6a3';ctx.fillRect(x+9,y+9,8,8);
            if(path[pos]===i)Nexo.art.icon(ctx,1,x,y,s);
          }
        }
        label(ctx,tab===0?'S = 2ⁿ − 1':tab===1?'Busca por retrocesso':'Passeio de Warnsdorff',320,329);
      }else if(tab===3){
        let previous=[320];
        for(let layer=1;layer<=Math.min(pos,4);layer++){
          const count=Math.min(16,branch**layer),points=Array.from({length:count},(_,i)=>75+(i+.5)*490/count);
          points.forEach((x,i)=>{const parent=previous[Math.floor(i*previous.length/count)];ctx.strokeStyle='#436175';ctx.beginPath();ctx.moveTo(parent,99+(layer-1)*44);ctx.lineTo(x,99+layer*44);ctx.stroke();ctx.fillStyle='#78dec0';ctx.fillRect(x-3,96+layer*44,6,6);});
          previous=points;
        }
        label(ctx,'●',320,103,'#f7ce77');label(ctx,'Amostra de ramos · nível '+pos,320,318);
      }else{
        const e=tree.events[pos];label(ctx,'MAX',320,101,'#ffc96d');
        groups.forEach((g,k)=>{
          const cx=114+k*202;
          ctx.strokeStyle='#516575';ctx.beginPath();ctx.moveTo(320,111);ctx.lineTo(cx,166);ctx.stroke();
          label(ctx,'MIN',cx,182,e.g===k?'#7af3c8':'#a9b4bd');
          g.forEach((v,j)=>{
            const x=cx+(j-1)*53,id=k+'-'+j;
            ctx.strokeStyle=e.pruned.includes(id)?'#ae7388':'#516575';ctx.beginPath();ctx.moveTo(cx,189);ctx.lineTo(x,245);ctx.stroke();
            label(ctx,e.pruned.includes(id)?'×':v,x,268,e.seen.includes(id)?'#ffce78':'#a0a6b6');
          });
        });
        label(ctx,pos===length()?'Ganho garantido · '+tree.value:'× indica uma folha cortada',320,321);
      }
    }
    return {tick,draw,why:whys[tab],pointer(kind,x,y){if(kind!=='down'||tab!==0&&tab!==2)return;
      const c=Math.floor((x-grid.x)/grid.s),r=Math.floor((y-grid.y)/grid.s);
      if(c<0||r<0||c>=side||r>=side)return;
      const n=r*side+c;
      if(tab===0)set(n+1);else{path=tour(n);set(0);}
      const input=line.querySelector('input');if(input){input.value=n+1;input.nextElementSibling.textContent=n+1;}
    }};
  }
  return {grains,cells,queens,queensResult,tour,minimax,notation,tabs,whys,create};
})();
