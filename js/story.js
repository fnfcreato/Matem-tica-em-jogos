'use strict';
(()=>{
  const {ui,state,frame,fmt,pct,cube,chess,uno}=Nexo,{$,button}=ui;
  const models=[cube,chess,uno], names=['Cubo Mágico','Xadrez','Uno'];
  const odds=uno.odds(uno.tableCard());
  const titles=['Permutações e simetrias','Estratégia e busca','Probabilidade e contagem'];
  const guardians=['Prisma','Dama Orbe','Naipe'];
  const sectorData=[
    {
      hook:'Se eu trocar só dois cantos do cubo, você consegue consertá-lo girando as faces?',
      lesson:'Cada peça tem uma posição e uma orientação. Um giro move quatro cantos e quatro arestas ao mesmo tempo.',
      demo:['Arraste para olhar outra face. Faça um giro e observe as paridades antes de desfazê-lo.','Aplique R U algumas vezes. Quantos pares você prevê até todas as peças voltarem?','Faça R U R′ U′. Descubra quantas peças continuam em casa.'],
      why:cube.whys[0],
      formulas:['Estados alcançáveis com centros fixos',cube.corners+'! · 3'+Nexo.sup(cube.corners-1)+' · '+cube.edges+'! · 2'+Nexo.sup(cube.edges-1)+' ÷ 2 = '+fmt(cube.states),'Ordem de R U = '+cube.cycle+' pares. Número de Deus = '+cube.diameter+' (fato provado na métrica de giros de face).'],
      extra:['Os cantos podem ocupar '+cube.corners+' casas e as arestas, '+cube.edges+'. O fatorial conta suas permutações.','A soma das torções dos cantos é zero módulo 3. O total de inversões das arestas é par. A última orientação de cada grupo fica determinada.','Só metade dos pares de permutações tem paridades iguais. Por isso dividimos por dois.','Fato provado: qualquer estado se resolve em até '+cube.diameter+' giros de face, e alguns exigem todos eles. Nessa métrica, uma meia-volta conta como um giro.'],
      questions:[
        ['Que informação falta quando você já sabe a casa de cada peça?',['Sua cor favorita','Sua orientação','O último giro'],1,'Uma peça pode estar na casa certa e ainda estar torcida.'],
        ['Por que uma troca isolada de dois cantos é impossível?',['As paridades ficariam diferentes','Os cantos estão colados','Arestas não se movem'],0,'Cada giro afeta as paridades dos dois grupos do mesmo jeito.'],
        ['R U voltou ao estado inicial. O que precisou coincidir?',['Só a face de cima','Apenas os centros','Todas as posições e orientações'],2,'O ciclo fecha quando cada peça recupera sua casa e sua orientação.']
      ]
    },{
      hook:'Tenho um tabuleiro e um único grão. Se dobrarmos a aposta em cada casa, quanto arroz será preciso?',
      lesson:'Na casa n, cabem 2ⁿ⁻¹ grãos. A soma até essa casa vale 2ⁿ − 1.',
      demo:['Escolha uma casa e compare o último termo com a soma de todos os anteriores.','Pause a busca. Avance um passo e observe quando a última rainha precisa recuar.','Toque em uma casa para iniciar outro passeio. O que muda quando há empate?','Mude a ramificação ou a profundidade. Qual ajuste aumenta mais o número de caminhos?','Observe alfa e beta. Inverta a ordem das folhas e compare a quantidade de cortes.'],
      why:chess.whys[0],
      formulas:['Crescimento e busca','S = 2'+Nexo.sup(chess.cells)+' − 1 = '+fmt(chess.grains(chess.cells)),'Oito rainhas · '+chess.queensResult.solutions.length+' soluções. Árvore regular · 35⁸⁰ ≈ '+chess.notation(35,80)+' caminhos.'],
      extra:['S(n) = 2ⁿ − 1 soma os grãos das primeiras n casas. A última casa sozinha recebe 2ⁿ⁻¹.','O backtracking abandona arranjos parciais inválidos. Warnsdorff prefere a casa com menos saídas livres.','Minimax alterna quem maximiza e quem minimiza. Quando beta ≤ alfa, a poda mantém o valor da raiz.'],
      questions:[
        ['Ao dobrar os grãos por casa, qual soma você usa para n casas?',['2 × n','2ⁿ − 1','n²'],1,'Subtrair S de 2S deixa só o último termo dobrado menos o primeiro grão.'],
        ['A próxima linha não tem casa segura. O que a busca das rainhas faz?',['Repete a mesma linha','Aceita o conflito','Recua e tenta outra coluna'],2,'O recuo permite testar as alternativas da decisão anterior.'],
        ['Quando o minimax pode podar as folhas restantes de um grupo MIN?',['Quando beta ≤ alfa','Sempre no segundo lance','Só após ler todas as folhas'],0,'MAX já tem uma opção tão boa quanto o melhor resultado possível nesse grupo.']
      ]
    },{
      hook:'Deixei um sete vermelho sobre a mesa. Você apostaria que a próxima carta combina com ele?',
      lesson:'Uma carta combina pela cor, pelo símbolo ou por ser curinga. Retire a carta da mesa antes de contar as restantes.',
      demo:['Acompanhe as pilhas. Por que há menos cartas com zero do que com sete?','Troque o sete por zero. Descubra qual grupo de cartas jogáveis encolhe.','Compare a linha verde da amostra com a linha dourada da teoria. Experimente lotes maiores.'],
      why:uno.whys[1],
      formulas:['Mãos e probabilidades','P(jogável | vermelho 7) = '+odds.hits+'/'+odds.total+' ≈ '+pct(odds.hits/odds.total),'C('+uno.deck.length+', '+uno.handSize+') = '+fmt(uno.hands)+' ≈ '+Nexo.scientific(uno.hands)+' mãos. P(≥ 1 curinga) ≈ '+pct(uno.wildProbability)+'.'],
      extra:['As '+uno.deck.length+' cartas físicas têm a mesma chance de serem compradas. Para a chance de combinar, retire a carta da mesa.','Para uma mão inicial, use o baralho inteiro. C(n,k) = n! ÷ [k! · (n−k)!] conta escolhas sem ordem.','P(≥ 1 curinga) = 1 − C('+ (uno.deck.length-uno.wilds)+',7) ÷ C('+uno.deck.length+',7). O complemento reúne as mãos totalmente coloridas.'],
      questions:[
        ['O sete vermelho está na mesa. Quantas cartas ainda podem sair?',[String(uno.deck.length-1),String(uno.deck.length),String(uno.deck.length-uno.wilds)],0,'Uma das cartas físicas já saiu da pilha.'],
        ['Como contar a chance de uma mão trazer algum curinga?',['Somar as cores da mesa','Subtrair de 1 a chance de zero curingas','Dividir a mão por dois'],1,'As mãos com zero e com pelo menos um curinga cobrem todos os casos.'],
        ['Por que devolver as cartas entre dois ensaios de Monte Carlo?',['Para ordenar a mão','Para repetir a mesma mão','Para restaurar as chances iniciais'],2,'Cada mão deve partir novamente do baralho completo.']
      ]
    }
  ];
  const ctx=$('game').getContext('2d'),presentButton=$('present');
  let demo=null,interactive=null,feedback='',afterFeedback=null,present=false,returnBattle=false,review=0,mainAction=null,fight=null,asking=null;
  let renderedScene='';
  const current=()=>sectorData[state.sector];
  const tabMax=()=>models[state.sector].tabs.length-1;
  const tip=$('next-tip');
  let marked=null,triedDemo=false,waitingStep=false;
  const experiments=[
    [['button','Clique em R para girar a face direita.'],['button','Aplique R U para contar o primeiro par de giros.'],['button','Aplique a sequência e veja quantas peças voltam para casa.']],
    [['input','Arraste “Ir à casa” para comparar os grãos e a soma.'],['button','Clique em “Próxima solução” para ver oito rainhas em segurança.'],['input','Mude a casa inicial para desenhar outro passeio.'],['input','Mude a ramificação e observe o número de caminhos.'],['button','Inverta a ordem das folhas e compare os cortes.']],
    [['button:last-of-type','Clique em “Ver baralho completo” para comparar as pilhas.'],['label:nth-of-type(2) select','Troque o símbolo 7 por 0 e confira a nova chance.'],['select','Escolha quantas mãos sortear a cada lote.']]
  ];
  function pointTo(target,message,anchor){
    if(marked){marked.classList.remove('guided');marked.removeAttribute('aria-describedby');}
    marked=target;
    if(!target){tip.hidden=true;return;}
    target.classList.add('guided');target.setAttribute('aria-describedby',tip.id);
    anchor.before(tip);tip.hidden=false;
    if(tip.textContent!==message)tip.textContent=message;
  }
  function guide(){
    const bar=$('actions').parentElement,primaryButton=$('actions').querySelector('.primary');
    if(Nexo.battle.active()){
      if(frame.paused)pointTo($('pause'),'Clique em ▶ para iniciar a esquiva.',$('pause').closest('.transport'));
      else pointTo(null);
      return;
    }
    if(state.phase==='demo'&&!triedDemo){
      const row=$('workbench').querySelector('.tool-row');
      const [selector,message]=experiments[state.sector][state.tab];
      const control=row.querySelector(selector);
      pointTo(control.closest('label')||control,message,row);return;
    }
    if(state.phase==='demo'&&waitingStep){
      pointTo($('step'),'A animação está pausada. Clique no passo para ver a mudança.',$('step').closest('.transport'));return;
    }
    if(asking||state.phase==='final'){
      pointTo($('encounter').querySelector('.options'),asking?'Clique no resultado antes que o tempo acabe.':'Escolha um jogo no quadro para consultar suas fórmulas.',bar);return;
    }
    const hints={
      intro:'Comece aqui. Clique em “Iniciar jornada” para abrir a primeira porta.',
      hub:state.done===3?'Abra o arquivo para rever as fórmulas dos três jogos.':'Entre na porta de '+names[Math.min(state.done,2)]+' pelo botão destacado.',
      hook:'Leia a pergunta do guardião e abra a explicação.',
      lesson:'Abra o laboratório para experimentar essa ideia.',
      demo:'Continue explorando ou use o botão destacado para seguir.',
      battle:feedback?'Aguarde um instante ou clique em “Continuar”.':'Clique em “Atacar” e resolva a conta em 5 segundos.',
      summary:'Leia o cartão e use o botão destacado para seguir a jornada.'
    };
    pointTo(primaryButton,hints[state.phase],bar);
  }
  function persist(){$('save-note').textContent=Nexo.save()?'Progresso salvo neste dispositivo':'Progresso nesta sessão';}
  const chapter=()=>state.phase==='intro'?'PRÓLOGO':state.phase==='hub'?'HUB CENTRAL':state.phase==='final'?'EPÍLOGO':'SETOR '+String(state.sector+1).padStart(2,'0');
  function heading(word){if(renderedScene===word)return;Nexo.lettering($('page-title'),word);renderedScene=word;}
  function drawDoors(){
    $('doors').replaceChildren();
    const thumbnails=['#203a32','#342b43','#3e3027'];
    names.forEach((name,i)=>{
      const tone=Nexo.art.palettes[i][3],door=button('',()=>chooseDoor(i),'door');
      door.style.setProperty('--tone',tone);door.style.setProperty('--tile',thumbnails[i]);door.style.setProperty('--tile-edge',Nexo.art.palettes[i][1]);
      door.setAttribute('aria-current',String(i===(['intro','hub'].includes(state.phase)?Math.min(state.done,2):state.sector)));
      const thumb=document.createElement('span');thumb.className='thumb';const canvas=document.createElement('canvas');canvas.width=32;canvas.height=32;canvas.setAttribute('aria-hidden','true');Nexo.art.tile(canvas,i);thumb.append(canvas);
      const desc=document.createElement('span');desc.className='desc';const tag=document.createElement('span');tag.className='sector-tag';tag.textContent='SETOR '+String(i+1).padStart(2,'0')+(i<state.done?' · CONCLUÍDO':i>state.done?' · FECHADO':' · ABERTO');
      const title=document.createElement('strong');title.textContent=name;const small=document.createElement('small');small.textContent=titles[i];desc.append(tag,title,small);
      const arrow=document.createElement('span');arrow.className='chev';arrow.textContent=i<state.done?'✓':'›';arrow.setAttribute('aria-hidden','true');door.append(thumb,desc,arrow);$('doors').append(door);
    });
    $('fraction').textContent=state.done+' / '+names.length;$('progress').replaceChildren();
    names.forEach((_,i)=>{const segment=document.createElement('i');if(i<state.done)segment.className='on';$('progress').append(segment);});
  }
  function chooseDoor(i){
    if(i>state.done){ui.modal('Porta do setor '+(i+1),[names[i]+' guarda o estudo de '+titles[i].toLowerCase()+'.','Conclua '+names[i-1]+' para atravessar esta porta.']);return;}
    if(state.phase==='battle' && Nexo.battle.active()){ui.modal('Turno de esquiva',['A rodada termina em poucos segundos. Depois você pode voltar ao mapa.']);return;}
    if(i!==state.sector || !['battle','demo'].includes(state.phase)){state.score=0;fight=null;}
    state.sector=i;state.tab=0;returnBattle=false;go('lesson');
  }
  function go(phase){
    Nexo.battle.cancel();state.phase=phase;asking=null;feedback='';afterFeedback=null;
    render();persist();
  }
  function primary(label,fn){
    const btn=button(label,fn,'primary');$('actions').append(btn);if(!mainAction)mainAction=fn;return btn;
  }
  function secondary(label,fn){$('actions').append(button(label,fn,'secondary'));}
  function speak(name,text){ui.say(name.toLocaleUpperCase('pt-BR'),text);}
  function panel(title,lines,choices){
    const box=$('encounter');box.hidden=false;box.replaceChildren();
    const h=document.createElement('h3');h.textContent=title;box.append(h);
    lines.forEach(l=>{const p=document.createElement('p');p.textContent=l;box.append(p);});
    if(choices){const opt=document.createElement('div');opt.className='options';box.append(opt);choices.forEach(([l,fn])=>opt.append(button(l,fn)));}
    return box;
  }
  function render(){
    demo=null;interactive=null;mainAction=null;triedDemo=false;waitingStep=false;
    $('actions').replaceChildren();$('workbench').replaceChildren();$('workbench').hidden=true;$('screen').dataset.phase=state.phase;
    $('encounter').hidden=true;$('joystick').hidden=true;$('screen').classList.toggle('demo',state.phase==='demo');
    $('chapter').textContent=chapter();$('place').textContent='⌖ '+(['intro','hub'].includes(state.phase)?'ÁTRIO CENTRAL':state.phase==='final'?'ARQUIVO FINAL':names[state.sector].toLocaleUpperCase('pt-BR'));
    $('hearts').hidden=!['intro','hub','battle','hook'].includes(state.phase);$('hearts').textContent='♥ ♥ ♥';$('hearts').setAttribute('aria-label','Fôlego completo');
    $('game').setAttribute('aria-label',state.phase==='demo'?'Experimento de '+names[state.sector]+' · '+models[state.sector].tabs[Math.min(state.tab,tabMax())]:state.phase==='battle'?'Arena de '+guardians[state.sector]:['hook','lesson'].includes(state.phase)?'Encontro com '+guardians[state.sector]:'Caverna com portais do cubo, do cavalo e das cartas');
    const d=current(),s=state.sector;
    drawDoors();heading(['intro','hub'].includes(state.phase)?'Câmara dos Portais':state.phase==='final'?'Arquivo da Jornada':names[s]);
    if(state.phase==='intro'){
      speak('Lume · guia','Sou Lume! Cada portal guarda um jogo. Siga a seta dourada para dar o primeiro passo.');
      primary('▶ Iniciar jornada',()=>go('hub'));
    }else if(state.phase==='hub'){
      const i=Math.min(state.done,2);
      speak('Lume · guia',state.done===3?'As três portas estão acesas. Seu caderno de fórmulas está completo.':(state.done?'':'Sou Lume! Cada porta guarda um jogo e um guardião. Vença com contas rápidas. ')+'A porta de '+names[i]+' está aberta. Entre para conhecer '+guardians[i]+'.');
      primary(state.done===3?'Abrir arquivo final':'▶ Entrar em '+names[i],()=>state.done===3?go('final'):chooseDoor(i));
      interactive=(kind,x,y)=>{
        if(kind!=='down')return;
        const portal=[[245,395,75,279],[71,183,132,286],[462,573,132,286]].findIndex(([l,r,t,b])=>x>=l&&x<=r&&y>=t&&y<=b);
        if(portal>=0)chooseDoor(portal);
      };
    }else if(state.phase==='hook'){
      speak(guardians[s]+' · guardião',d.hook);primary('Ler explicação',()=>go('lesson'));secondary('Mapa',()=>go('hub'));
    }else if(state.phase==='lesson'){
      speak(guardians[s],d.hook+' '+d.lesson);primary('▶ Abrir laboratório',()=>{state.tab=0;go('demo');});secondary('Mapa',()=>go('hub'));
    }else if(state.phase==='demo'){
      state.tab=Nexo.clamp(state.tab,0,tabMax());
      const model=models[s],work=$('workbench');work.hidden=false;
      const tabs=document.createElement('div');tabs.className='tabbar';tabs.setAttribute('aria-label','Experimentos');
      model.tabs.forEach((name,i)=>{const b=button(name,()=>setTab(i));b.setAttribute('aria-pressed',String(i===state.tab));tabs.append(b);});
      work.append(tabs);demo=model.create(state.tab,work);interactive=demo.pointer;
      speak(guardians[s]+' · laboratório',d.demo[state.tab]);
      const last=state.tab===tabMax();
      primary(returnBattle?'Voltar à batalha':'⚔ Enfrentar guardião',()=>go('battle'));
      if(!returnBattle&&!last)secondary('Próximo experimento',()=>setTab(state.tab+1));
    }else if(state.phase==='battle'){
      battleMenu();
    }else if(state.phase==='summary'){
      panel('Cartão de fórmulas · '+names[s],d.formulas.slice(1));
      speak(guardians[s],['Agora você conhece os limites dos meus giros. Guarde a fórmula para a próxima porta.','Você percorreu minha árvore e soube quando parar a busca. Leve esse registro.','Você mediu a sorte com um baralho inteiro. Nosso experimento está registrado.'][s]);
      primary(s===2 && state.done===3?'Ver resumo final':'Voltar à câmara',()=>go(s===2 && state.done===3?'final':'hub'));
    }else{
      const data=sectorData[review];panel(names[review],data.formulas.slice(1),names.map((name,i)=>[name,()=>{review=i;render();}]));
      speak('Lume · guia','Jornada completa! As fórmulas dos três setores estão aqui para a sua aula.');
      primary('Revisitar a câmara',()=>go('hub'));
    }
    $('game').tabIndex=demo?.camera?0:-1;
    paint();syncTransport();guide();
  }
  function setTab(i){state.tab=i;render();persist();}
  const fresh=()=>{const m=45+state.sector*10;return {mhp:m,ehp:m,hp:Nexo.battle.MAXHP,heals:3,round:0};};
  // mostra uma mensagem curta e continua sozinho (o botão Continuar pula a espera)
  function say2(text,next,sec=1.5){
    feedback=text;afterFeedback=next;
    Nexo.battle.later(sec,()=>{const n=afterFeedback;feedback='';afterFeedback=null;n?.();});
    render();
  }
  function battleMenu(){
    const B=Nexo.battle,s=state.sector;fight=fight||fresh();
    const title=guardians[s]+' · PV '+fight.ehp+' / '+fight.mhp;
    $('hearts').textContent='♥ '+fight.hp+' / '+B.MAXHP;$('hearts').setAttribute('aria-label','HP '+fight.hp+' de '+B.MAXHP);
    if(feedback){
      panel(title,[feedback]);speak(guardians[s],fight.ehp<=0?'Você venceu esta batalha!':'Prepare o mouse!');
      primary('Continuar',()=>B.skip());
    }else if(asking){
      const {kind,q}=asking;
      const choices=q.choices.map(value=>[String(value),()=>B.submit(value)]);
      const p=panel((kind==='atk'?'Ataque':'Cura')+' · '+B.TIME+' s',[q.t],choices);
      p.querySelector('.options').classList.add('answers');
      const meter=document.createElement('div'),fill=document.createElement('i');
      fill.id='ask-fill';meter.className='meter';meter.append(fill);p.append(meter);
      speak(guardians[s],'Qual é o resultado? Clique em um dos três números.');
    }else{
      const p=panel(title,['Seu HP: '+fight.hp+' / '+B.MAXHP]),m=document.createElement('div'),f=document.createElement('i');
      f.style.width=(100*fight.ehp/fight.mhp)+'%';m.className='meter';m.append(f);p.append(m);
      speak(guardians[s],'Sua vez! Clique em Atacar e acerte a conta em '+B.TIME+' segundos. Quanto mais rápido, mais dano.');
      primary('Atacar',()=>startAsk('atk'));
      const heal=button('Curar ('+fight.heals+')',()=>startAsk('heal'),'secondary');
      heal.disabled=fight.heals<1||fight.hp>=B.MAXHP;$('actions').append(heal);
      secondary('Explorar',()=>{returnBattle=true;go('demo');});secondary('Fórmulas',()=>formula());
    }
    if(present)secondary('Pular batalha',completeSector);
  }
  function startAsk(kind){
    asking={kind,q:Nexo.battle.question(state.sector,fight.round)};
    Nexo.battle.ask(asking.q,resolve);render();
  }
  function resolve(ok,left,timeout){
    const B=Nexo.battle,{kind,q}=asking;asking=null;Nexo.audio.answer(ok);
    if(!ok){
      B.pop(timeout?'TEMPO!':'ERROU','#ff657d');
      return say2((timeout?'Tempo esgotado! ':'Errou! ')+q.t.replace('?',q.a)+(kind==='atk'?' Seu ataque falhou.':' A cura falhou.'),launchDodge);
    }
    if(kind==='heal'){
      const h=Math.min(10,B.MAXHP-fight.hp);fight.hp+=h;fight.heals--;B.pop('+'+h,'#6ee5b2');
      return say2('Você recuperou '+h+' de HP.',launchDodge);
    }
    const crit=left>3.5,d=Math.round((12+left*2.8)*(crit?1.5:1)),won=(fight.ehp=Math.max(0,fight.ehp-d))<=0;
    B.hit();B.pop('-'+d,crit?'#ffe566':'#ffffff');
    say2((crit?'CRÍTICO! ':'Acertou! ')+d+' de dano.'+(won?' '+guardians[state.sector]+' foi vencido pela matemática!':''),won?completeSector:launchDodge,won?2.2:1.5);
  }
  function launchDodge(){
    const s=state.sector;$('encounter').hidden=true;$('actions').replaceChildren();mainAction=null;
    if(present)secondary('Pular batalha',completeSector);
    speak(guardians[s],['Desvie dos blocos verdes. A faixa inteira vai girar um quarto de volta.','A trilha pontilhada anuncia o salto do cavalo. Deixe a casa de destino livre.','Desvie das cartas jogáveis com borda clara. As demais passam por você.'][s]);
    Nexo.battle.begin(s,fight.hp,fight.round,hp=>{
      fight.hp=hp;fight.round++;
      if(hp>0)return render();
      fight=fresh();say2('Seu coração se partiu! O guardião recuperou as forças. Tente de novo.',()=>render());
    });
    paint();guide();
  }
  function completeSector(){
    fight=null;state.score=current().questions.length;state.done=Math.max(state.done,state.sector+1);returnBattle=false;
    Nexo.audio.chime();go('summary');
  }
  function formula(){const d=current();ui.modal('Fórmulas · '+names[state.sector],[...d.formulas.slice(1),...d.extra]);}
  function why(){
    const s=state.sector,d=current();
    if(Nexo.battle.active()){ui.modal('Por que esse padrão?',[
      ['A faixa representa peças presas à mesma camada.','Todos os blocos giram ao redor de um centro comum. O giro termina após um quarto de volta.','Espere a faixa escura anunciar a posição inicial. Leve o coração para fora do arco.'],
      ['A linha pontilhada desenha dois passos em um eixo e um no outro.','No xadrez, o cavalo salta direto ao destino e pode passar sobre outras peças.','Aqui a trilha animada mostra a geometria do salto para você poder esquivar.'],
      ['Confira a carta da mesa no alto da arena.','Uma carta jogável combina pela cor, pelo símbolo ou por ser curinga. A borda clara também marca o perigo.','Todas as outras cartas atravessam o coração sem consumir fôlego.']
    ][s]);return;}
    const early=['intro','hub'].includes(state.phase);
    ui.modal(early?'Como atravessar as portas?':'Por quê? · '+names[state.phase==='final'?review:s],early?
      ['Os símbolos nas portas indicam cubo, xadrez e cartas. Lume acompanha você pelos três setores.','Em cada laboratório, altere as escolhas e observe o resultado. Use pausa, passo e velocidade na base do console.','Clique no resultado para atacar o guardião e mova o mouse para desviar. Ao vencer, você ganha o cartão de fórmulas.']:
      state.phase==='demo'?demo.why:state.phase==='final'?sectorData[review].extra:['battle','summary'].includes(state.phase)?d.extra:d.why);
  }
  function paintLesson(){
    const s=state.sector;Nexo.art.lab(ctx,s);
    ctx.textAlign='center';ctx.fillStyle='#d7ddda';ctx.font='bold 17px monospace';
    ctx.fillText(['Peças de um cubo 3 × 3 × 3','Grãos por casa','Grupos de cartas jogáveis'][s],320,118);
    const vals=s===0?[cube.corners+' cantos',cube.edges+' arestas']:s===1?[1,2,4,8].map(n=>String(n)):['Cor','Símbolo','Curinga'];
    vals.forEach((label,i)=>{
      const x=320+(i-(vals.length-1)/2)*(s===0?174:112);
      if(s===1){for(let g=0;g<Number(label);g++){ctx.fillStyle='#edc875';ctx.fillRect(x-17+(g%4)*11,197+Math.floor(g/4)*10,7,4);}}
      else if(s===0){Nexo.art.icon(ctx,0,x-29,177,58);ctx.fillStyle='#ffcf67';if(i===0)ctx.fillRect(x-5,202,9,9);else ctx.fillRect(x+9,195,10,5);}
      else{ctx.fillStyle=['#f38374','#73c9a3','#b28cdc'][i];ctx.fillRect(x-19,175,38,59);ctx.fillStyle='#182234';ctx.font='bold 23px monospace';ctx.fillText(['3','7','✦'][i],x,211);}
      ctx.fillStyle='#e6e6d7';ctx.font='bold 17px monospace';ctx.fillText(label,x,274);
    });
  }
  function paint(){
    ctx.save();ctx.imageSmoothingEnabled=false;
    if(Nexo.battle.active()){
      Nexo.battle.draw(ctx);const hp=Nexo.battle.health(),hearts=$('hearts'),display='♥ '+hp+' / '+Nexo.battle.MAXHP;
      if(hearts.textContent!==display){hearts.textContent=display;hearts.setAttribute('aria-label','HP '+hp+' de '+Nexo.battle.MAXHP);}
    }
    else if(demo){Nexo.art.lab(ctx,state.sector);demo.draw(ctx);}
    else if(state.phase==='lesson')paintLesson();
    else if(state.phase==='battle'){
      Nexo.art.lab(ctx,state.sector);Nexo.art.guardian(ctx,state.sector,267+Nexo.battle.shake(),59,106,frame.time);Nexo.battle.drawPop(ctx);
    }else if(state.phase==='hook'){
      Nexo.art.lab(ctx,state.sector);Nexo.art.guardian(ctx,state.sector,247,112,146,frame.time);
      ctx.textAlign='center';ctx.font='bold 21px monospace';ctx.fillStyle=Nexo.art.palettes[state.sector][3];ctx.fillText(guardians[state.sector],320,307);
    }else Nexo.art.scene(ctx,frame.time,['intro','hub'].includes(state.phase)?-1:state.sector);
    ctx.restore();
  }
  function prevSlide(){
    if(Nexo.battle.active()){go('demo');return;}
    switch(state.phase){
      case 'hub':if(state.done){state.sector=state.done-1;go('summary');}else go('intro');break;
      case 'hook':go('hub');break;
      case 'lesson':go('hub');break;
      case 'demo':state.tab>0?setTab(state.tab-1):go('lesson');break;
      case 'battle':go('demo');break;
      case 'summary':go('battle');break;
      case 'final':if(review>0){review--;render();}else go('summary');break;
    }
  }
  function nextSlide(){
    if(state.phase==='battle'){completeSector();return;}
    if(state.phase==='final'&&review<names.length-1){review++;render();return;}
    mainAction?.();
  }
  function syncTransport(){
    $('slide-prev').disabled=state.phase==='intro';
    const label=frame.paused?'Reproduzir animação':'Pausar animação';
    $('pause').textContent=frame.paused?'▶':'Ⅱ';$('pause').title=label;$('pause').setAttribute('aria-label',label);
    $('pause').setAttribute('aria-pressed',String(frame.paused));$('speed').textContent=fmt(frame.speed)+'×';
    $('safe').checked=state.safe;syncSound();
  }
  function syncSound(){
    $('mute').textContent=state.muted?'Ativar som':'Silenciar';
    $('sound-test').textContent=state.muted?'Ativar e testar':'Testar som';
    $('sound-icon').setAttribute('href',state.muted?'#i-muted':'#i-volume');
    $('volume').value=state.volume;$('volume-value').textContent=state.volume+'%';
  }
  async function full(){
    try {if(document.fullscreenElement)await document.exitFullscreen();else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();else throw Error();}
    catch{ui.modal('Tela cheia',['Este navegador mantém a barra de navegação visível. No computador, use o comando de tela cheia do navegador.']);}
  }
  $('pause').onclick=()=>{frame.paused=!frame.paused;if(!frame.paused)waitingStep=false;syncTransport();guide();};
  $('step').onclick=()=>{frame.paused=true;waitingStep=false;Nexo.advance(.2,true);syncTransport();guide();};
  $('speed').onclick=()=>{const rates=[.5,1,2,4];frame.speed=rates[(rates.indexOf(frame.speed)+1)%rates.length];syncTransport();};
  $('safe').onchange=()=>{state.safe=$('safe').checked;persist();};
  $('slide-prev').onclick=prevSlide;$('slide-next').onclick=nextSlide;
  const audioMenu=$('sound-menu'),audioStatus=$('sound-status');
  audioMenu.ontoggle=()=>{
    if(audioMenu.open)audioStatus.textContent=state.muted?'O jogo está em silêncio.':Nexo.audio.running()?'Use “Testar som” para ouvir três notas.':'Clique em “Testar som” para iniciar o áudio.';
  };
  document.addEventListener('click',e=>{if(audioMenu.open&&!audioMenu.contains(e.target))audioMenu.open=false;});
  audioMenu.addEventListener('keydown',e=>{
    if(e.key==='Escape'){audioMenu.open=false;audioMenu.querySelector('summary').focus();}
    e.stopPropagation();
  });
  $('volume').oninput=()=>{Nexo.audio.volume(Number($('volume').value));syncSound();};
  $('mute').onclick=async()=>{
    Nexo.audio.mute(!state.muted);syncSound();
    if(state.muted){audioStatus.textContent='O jogo está em silêncio.';return;}
    const ready=await Nexo.audio.unlock(false);
    if(!state.muted){audioStatus.textContent=ready?'Som ligado.':'O navegador bloqueou o áudio. Tente “Testar som”.';if(ready)Nexo.audio.chime();}
  };
  $('sound-test').onclick=async()=>{
    const result=Nexo.audio.test();syncSound();audioStatus.textContent='Iniciando o teste de três notas…';
    const pending=setTimeout(()=>{if(!state.muted)audioStatus.textContent='O navegador ainda não liberou o áudio. Confira a permissão de som da aba e teste novamente.';},1500);
    const ready=await result;clearTimeout(pending);
    if(!state.muted)audioStatus.textContent=ready?'Três notas em sequência. Se houver silêncio, confira o volume da aba e do aparelho.':'O áudio não iniciou. Confira a permissão de som da aba e tente outra vez.';
  };
  document.addEventListener('click',event=>{
    if(event.isTrusted && document.fullscreenEnabled && !document.fullscreenElement && !event.target.closest('#full')){
      document.documentElement.requestFullscreen().catch(()=>{});
    }
  },{once:true,capture:true});
  document.addEventListener('fullscreenchange',()=>{
    const label=document.fullscreenElement?'Sair da tela cheia':'Tela cheia';
    $('full').title=label;$('full').setAttribute('aria-label',label);
  });
  $('full').onclick=full;$('why').onclick=why;
  presentButton.onclick=()=>{
    present=!present;document.body.classList.toggle('presentation',present);presentButton.setAttribute('aria-pressed',String(present));
    presentButton.querySelector('span').textContent=present?'Sair da apresentação':'Apresentação';
    $('present-guide').hidden=!present;
    if(Nexo.battle.active()){if(present)secondary('Pular batalha',completeSector);else $('actions').replaceChildren();}
    else if(state.phase==='battle')render();
  };
  addEventListener('keydown',e=>{
    if(e.repeat || e.ctrlKey || e.metaKey || e.altKey || frame.modal || /INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;
    if(e.key.toLowerCase()==='f'){e.preventDefault();full();return;}
    if(present && ['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();e.key==='ArrowLeft'?prevSlide():nextSlide();return;}
    if(e.key==='Enter' && !['BUTTON','A'].includes(e.target.tagName)){e.preventDefault();mainAction?.();}
  });
  const canvas=$('game');
  for(const event of ['input','change','click'])$('workbench').addEventListener(event,e=>{
    if(frame.paused)paint();
    if(!e.target.closest('.tool-row') || (event==='click'&&!e.target.closest('button')))return;
    triedDemo=true;waitingStep=frame.paused&&(state.sector===0||state.sector===2&&state.tab===2);guide();
  });
  for(const [event,kind] of [['pointerdown','down'],['pointermove','move'],['pointerup','up'],['pointercancel','up']]){
    canvas.addEventListener(event,e=>{
      if(!interactive)return;if(kind==='down')canvas.setPointerCapture(e.pointerId);
      const rect=canvas.getBoundingClientRect();interactive(kind,(e.clientX-rect.left)*640/rect.width,(e.clientY-rect.top)*480/rect.height);
      if(frame.paused)paint();
    });
  }
  canvas.addEventListener('keydown',e=>{
    if(!demo?.camera||present)return;
    const delta={ArrowLeft:[-.15,0],ArrowRight:[.15,0],ArrowUp:[0,-.15],ArrowDown:[0,.15]}[e.key];
    if(delta){e.preventDefault();demo.camera(...delta);paint();}
  });

  Nexo.art.guide($('portrait').getContext('2d'),1,1,2);
  ui.inputs();frame.paused=Nexo.reduced;
  frame.update=(dt,step)=>{
    ui.type(dt,step);demo?.tick(dt,step);Nexo.battle.tick(dt);
    const l=Nexo.battle.left(),f=l!==null&&$('ask-fill');if(f)f.style.width=(100*l/Nexo.battle.TIME)+'%';
  };
  frame.paint=paint;if(state.phase==='intro')state.phase='hub';if(state.phase==='hook')state.phase='lesson';render();persist();Nexo.start();
})();
