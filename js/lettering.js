'use strict';
// Letras matriciais originais. O SVG preserva o nome acessível do título em qualquer escala.
Nexo.lettering=(el,word)=>{
  const rows={
    A:'0e11111f111111',B:'1e11111e11111e',C:'0f10101010100f',D:'1e11111111111e',E:'1f10101e10101f',F:'1f10101e101010',G:'0f10101711110f',H:'1111111f111111',I:'1f04040404041f',J:'0702020212120c',K:'11121418141211',L:'1010101010101f',M:'111b1515111111',N:'11191915131311',O:'0e11111111110e',P:'1e11111e101010',Q:'0e11111115120d',R:'1e11111e141211',S:'0f10100e01011e',T:'1f040404040404',U:'1111111111110e',V:'11111111110a04',W:'1111111515150a',X:'11110a040a1111',Y:'11110a04040404',Z:'1f01020408101f',
    a:'00000e010f110f',b:'1010161911111e',c:'00000f1010100f',d:'01010d1311110f',e:'00000e111f100f',f:'0609081c080808',g:'00000f11110f01',h:'10101619111111',i:'04000c0404040e',j:'0200060202120c',k:'10101214181412',l:'0c04040404040e',m:'00001a15151515',n:'00001619111111',o:'00000e1111110e',p:'00001e11111e10',q:'00000f11110f01',r:'00001619101010',s:'00000f100e011e',t:'08081e08080906',u:'0000111111130d',v:'00001111110a04',w:'0000111115150a',x:'0000110a040a11',y:'00001111110f01',z:'00001f0204081f',' ':'00000000000000'
  };
  let path='',cursor=0;
  for(const ch of word){
    const norm=ch.normalize('NFD'),base=norm[0],data=rows[base]||rows[base.toUpperCase()]||rows[' '];
    for(let y=0;y<7;y++){const bits=parseInt(data.slice(y*2,y*2+2),16);
      for(let x=0;x<5;x++)if(bits&(1<<(4-x)))path+='M'+(cursor+x)+' '+(y+2)+'h1v1h-1z';
    }
    if(norm.length>1){const mark=norm[1];const y=base===base.toLowerCase()?2:0;
      for(const [x,dy] of (mark==='̂'?[[1,1],[2,0],[3,1]]:mark==='̃'?[[0,1],[1,0],[2,0],[3,1],[4,0]]:mark==='̧'?[[2,9],[1,10]]:[[2,1],[3,0]]))path+='M'+(cursor+x)+' '+(mark==='̧'?dy:y+dy)+'h1v1h-1z';
    }
    cursor+=ch===' '?4:6;
  }
  const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),p=document.createElementNS(ns,'path');
  svg.setAttribute('viewBox','0 0 '+(cursor-1)+' 11');svg.setAttribute('width',cursor-1);svg.setAttribute('height','11');svg.setAttribute('aria-hidden','true');svg.setAttribute('shape-rendering','crispEdges');
  p.setAttribute('d',path);p.setAttribute('fill','currentColor');svg.append(p);el.replaceChildren(svg);el.setAttribute('aria-label',word);
};
