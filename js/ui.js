'use strict';
Nexo.ui = (() => {
  const $=id=>document.getElementById(id);
  function button(label,run,cls='',title='') {
    const b=document.createElement('button');
    b.type='button'; b.className=cls; b.textContent=label; b.onclick=run;
    if(title)b.title=title;
    return b;
  }
  let line='', shown=0;
  function say(name,body) {
    $('speaker').textContent=name; line=body; shown=Nexo.reduced||Nexo.frame.paused?line.length:0;
    $('speech').textContent=line.slice(0,shown); $('dialogue').setAttribute('aria-label',name+'. '+body);
    $('narration').textContent=name+'. '+body;
  }
  function type(dt,step) {
    if(shown>=line.length)return;
    const before=Math.floor(shown);
    shown=step?line.length:Math.min(line.length,shown+dt*65);
    $('speech').textContent=line.slice(0,shown);
    if(Math.floor(shown/4)>Math.floor(before/4)) Nexo.audio.blip();
  }
  function modal(title,paragraphs) {
    const dlg=$('modal');
    $('modal-title').textContent=title; $('modal-body').replaceChildren();
    paragraphs.forEach((p,i)=>{
      const row=document.createElement('p'), num=document.createElement('b');
      num.textContent=String(i+1).padStart(2,'0');
      row.append(num,document.createTextNode(p)); $('modal-body').append(row);
    });
    Nexo.keys.clear(); Nexo.frame.modal=true;
    if (!dlg.open) dlg.showModal();
  }
  function inputs() {
    const mapping={ArrowUp:'up',w:'up',ArrowDown:'down',s:'down',ArrowLeft:'left',a:'left',ArrowRight:'right',d:'right'};
    for (const event of ['keydown','keyup']) addEventListener(event,e=>{
      const dir=mapping[e.key]||mapping[e.key.toLowerCase()];
      if (!dir || Nexo.frame.modal || !Nexo.battle?.active()) return;
      e.preventDefault();
      if(event==='keydown')Nexo.keys.add(dir); else Nexo.keys.delete(dir);
    });
    for (const b of document.querySelectorAll('[data-dir]')) {
      b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);Nexo.keys.add(b.dataset.dir);};
      b.onlostpointercapture=()=>Nexo.keys.delete(b.dataset.dir);
    }
    const dlg=$('modal'); $('close-modal').onclick=()=>{dlg.close();Nexo.frame.modal=false;};
    dlg.addEventListener('close',()=>{Nexo.frame.modal=dlg.open;});
    for (const event of ['click','keydown','pointerup']) addEventListener(event,e=>{
      if(e.isTrusted && !e.repeat && !e.target.closest?.('#sound-test,#mute') && !Nexo.state.muted && !Nexo.audio.running())Nexo.audio.unlock();
    },{capture:true});
  }
  return {$,button,say,type,modal,inputs};
})();
