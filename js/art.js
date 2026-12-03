'use strict';
Nexo.art=(()=>{
  const palettes=[
    ['#112c31','#155346','#21946e','#53d7a3','#b4ffce'],
    ['#251d39','#45335d','#705294','#ab85d2','#e3cbfa'],
    ['#352634','#644139','#a66b42','#e99b5b','#ffe4a0']
  ];
  const poly=(c,points,color)=>{c.fillStyle=color;c.beginPath();points.forEach(([x,y],i)=>c[i?'lineTo':'moveTo'](x,y));c.closePath();c.fill();};
  function rect(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));}
  function bitmap(c,rows,palette,x,y,scale){
    rows.forEach((row,j)=>[...row].forEach((p,i)=>{if(p!=='.')rect(c,x+i*scale,y+j*scale,scale,scale,palette[p]);}));
  }
  const knight=[
    '.....11.....','....1221....','...122231...','..12223231..','.122422331..','1222223331..','1221133331..','.11.133331..','...1333331..','..122222331.','.12222222331','.11111111111'];
  const crown=['...........','1....1....1','11..111..11','12111211121','.122222221.','.133333331.','.122222221.','11111111111'];
  function piece(c,type,x,y,size){
    c.save();c.translate(Math.round(x),Math.round(y));const s=size/12;c.scale(s,s);
    bitmap(c,type==='crown'?crown:knight,{1:'#463752',2:'#e8d1fe',3:'#a58bc3',4:'#49334d'},0,0,1);c.restore();
  }
  function icon(c,index,x,y,size) {
    c.save();c.translate(Math.round(x),Math.round(y));c.scale(size/30,size/30);
    if(index===0){
      const A=[15,2],B=[28,9],C=[15,16],D=[2,9];
      poly(c,[A,B,C,D],'#a6f4bd');poly(c,[D,C,[15,29],[2,22]],'#52b78c');poly(c,[C,B,[28,22],[15,29]],'#237e69');
      const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
      const line=(a,b)=>{c.strokeStyle='#183e38';c.lineWidth=1;c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke();};
      for(const [a,b,d,e] of [[A,B,D,C],[D,C,[2,22],[15,29]],[C,B,[15,29],[28,22]]])for(const t of [1/3,2/3]){
        line(mix(a,b,t),mix(d,e,t));line(mix(a,d,t),mix(b,e,t));
      }
    }else if(index===1)piece(c,'knight',1,0,28);
    else{
      for(const [dx,dy,a,color] of [[7,7,.30,'#b35b48'],[3,4,.04,'#f0a357'],[-2,4,-.23,'#ffd487']]){
        c.save();c.translate(12+dx,11+dy);c.rotate(a);rect(c,-8,-11,16,23,'#46323b');rect(c,-7,-10,14,21,color);
        poly(c,[[0,-6],[5,0],[0,6],[-5,0]],'#744237');rect(c,-5,-8,2,2,'#744237');rect(c,3,7,2,2,'#744237');c.restore();
      }
    }
    c.restore();
  }
  const bot=['.....22.........','....2322........','...223322.......','....2111111.....','...1144444411...','..144444444441..','..144111111441..','..141555555141..','..141566565141..','...1155555511...','....17777771....','..178877778871..','.14417777771441.','.14144444444141.','..114441144411..','...13331.13331..','...11111.11111..'];
  const botPal={1:'#19232e',2:'#2d766a',3:'#65bc9c',4:'#acccc0',5:'#243641',6:'#a4ffd3',7:'#de9a59',8:'#ffce78'};
  function guide(c,x,y,s){bitmap(c,bot,botPal,x,y,s);}
  function guardian(c,index,x,y,size,t){
    const p=palettes[index],lift=Nexo.reduced?0:Math.round(Math.sin(t*1.7)*1.4);
    c.save();c.translate(Math.round(x),Math.round(y));c.scale(size/44,size/44);
    rect(c,11,40,22,2,'#172330');rect(c,15,39,14,1,'#24323d');c.translate(0,lift);
    if(index===0){
      poly(c,[[11,23],[30,22],[33,32],[27,38],[17,36],[10,31]],p[1]);
      poly(c,[[14,26],[22,30],[29,25],[27,32],[22,35],[16,32]],p[3]);
      for(const hand of [2,34]){rect(c,hand,23,7,8,p[1]);rect(c,hand,23,6,3,p[3]);rect(c,hand+1,26,2,3,p[2]);}
      icon(c,0,5,-2,32);rect(c,12,15,4,2,'#102c30');rect(c,22,15,4,2,'#102c30');
      rect(c,13,15,2,1,'#fff0ae');rect(c,23,15,2,1,'#fff0ae');
    }else if(index===1){
      poly(c,[[15,16],[28,16],[33,31],[38,37],[29,36],[23,39],[16,35],[8,36],[12,27]],p[1]);
      poly(c,[[16,20],[20,25],[16,34],[12,33]],p[2]);poly(c,[[26,19],[29,26],[32,33],[27,31]],p[3]);
      piece(c,'knight',7,-2,28);rect(c,14,8,2,2,'#ffe8a9');
      rect(c,33,13,2,23,'#ae8c74');poly(c,[[34,6],[37,11],[34,15],[31,11]],p[3]);
      rect(c,14,25,12,2,p[3]);rect(c,20,27,3,3,'#f5d276');
    }else{
      poly(c,[[12,19],[28,18],[37,35],[25,33],[18,39],[8,35]],p[1]);
      poly(c,[[17,24],[24,24],[29,32],[24,36],[17,33]],p[3]);
      rect(c,1,19,5,8,p[3]);rect(c,36,17,5,8,p[3]);
      icon(c,2,6,-1,30);rect(c,12,15,5,3,'#3b2831');rect(c,21,14,4,3,'#3b2831');
      rect(c,13,15,2,1,'#fff2bf');rect(c,22,14,2,1,'#fff2bf');
    }
    c.restore();
  }
  let seed;
  function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
  function between(a,b){return a+Math.floor(random()*(b-a+1));}
  function arch(c,x,base,w,h,index){
    const pal=palettes[index],half=Math.floor(w/2),left=x-half,right=x+half,top=base-h,q=Math.round(w*.24),thick=Math.round(w*.15);
    const contour=(l,r,t,b,corner)=>[[l,b],[l,t+corner],[l+corner,t],[r-corner,t],[r,t+corner],[r,b]];
    const stone=[['#26323d','#37434a','#45505b','#5e6570','#7c8187'],['#292d42','#3c3a50','#4b455e','#675c74','#827388'],['#322c3d','#463c48','#554750','#6b5860','#88737a']][index];
    poly(c,contour(left+4,right+5,top-2,base+2,q),stone[0]);
    poly(c,contour(left,right,top,base,q),stone[4]);
    poly(c,contour(left+2,right-2,top+2,base,q),stone[2]);
    poly(c,contour(left+thick,right-thick,top+thick,base,q-2),pal[3]);
    poly(c,contour(left+thick+2,right-thick-2,top+thick+2,base,q-2),pal[1]);
    poly(c,contour(left+thick+4,right-thick-4,top+thick+4,base,q-2),pal[0]);
    c.save();
    c.beginPath();contour(left+thick+4,right-thick-4,top+thick+4,base,q-2).forEach(([px,py],i)=>c[i?'lineTo':'moveTo'](px,py));c.closePath();c.clip();
    const coreY=top+h*.56;
    const light=c.createRadialGradient(x,coreY,1,x,coreY,h*.48);
    light.addColorStop(0,pal[2]);light.addColorStop(.57,pal[1]);light.addColorStop(1,pal[0]);
    c.fillStyle=light;c.fillRect(left,top,w,h);
    c.strokeStyle=pal[2];c.lineWidth=.7;c.globalAlpha=.5;
    for(let orbit=0;orbit<2;orbit++){
      c.beginPath();c.ellipse(x,coreY,w*(.24+.035*orbit),h*(.28+.022*orbit),.26*orbit,0,Math.PI*2);c.stroke();
    }
    c.restore();
    for(let i=0;i<40;i++){
      const xx=between(left+thick+4,right-thick-4),yy=between(top+thick+q,base-3);
      rect(c,xx,yy,between(1,2),1,i%4?pal[1]:pal[2]);
    }
    for(const sx of [left,right-thick+1]){
      for(let y=base-9;y>top+q-1;y-=8){
        rect(c,sx-1,y,thick+2,7,stone[between(1,3)]);
        rect(c,sx-1,y,thick+2,1,stone[4]);rect(c,sx-1,y,1,7,stone[3]);rect(c,sx+thick,y+1,2,7,stone[0]);
        rect(c,sx+between(2,thick-2),y+3,2,1,stone[2]);
        if((base-y)%3===0){
          const inner=sx===left?sx+thick-2:sx+1;
          rect(c,inner,y+2,1,4,pal[2]);rect(c,inner-1,y+3,3,1,pal[2]);
        }
      }
      rect(c,sx-2,base-5,thick+4,5,stone[3]);rect(c,sx-3,base-1,thick+6,3,stone[1]);
      rect(c,sx-2,top+q,thick+5,3,stone[4]);rect(c,sx-1,top+q+3,thick+3,3,stone[1]);
    }
    for(let j=0;j<3;j++)for(const side of [-1,1]){
      const sx=x+side*(half-3-j*4),sy=top+q-4-j*4;
      poly(c,[[sx-3,sy],[sx,sy-3],[sx+4,sy+1],[sx+1,sy+5]],stone[j%2?3:4]);
    }
    for(let j=-1;j<=1;j++){rect(c,x+j*9-4,top,8,thick-2,stone[3]);rect(c,x+j*9-4,top,8,2,stone[4]);}
    poly(c,[[x-5,top-3],[x+5,top-3],[x+4,top+5],[x,top+9],[x-4,top+5]],stone[1]);
    poly(c,[[x,top-1],[x+3,top+2],[x,top+6],[x-3,top+2]],pal[3]);
    const step=Math.round(w*.10);
    for(let j=0;j<3;j++){
      const sx=left-2-j*3,sy=base+1+j*3,sw=w+4+j*6;
      rect(c,sx,sy,sw,3,stone[j%2?1:2]);rect(c,sx,sy,sw,1,j?stone[3]:pal[2]);
      rect(c,x-step,sy,step*2,1,pal[j===0?4:2]);
    }
  }
  let cached;
  function backdrop(){
    if(cached)return cached;
    const image=document.createElement('canvas');image.width=320;image.height=240;
    const c=image.getContext('2d');seed=91273;
    rect(c,0,0,320,240,'#101524');
    for(let y=20;y<125;y+=10)rect(c,0,y,320,12,['#121728','#151b30','#191e33','#1c2238'][Math.min(3,Math.floor(y/30))]);
    for(let i=0;i<400;i++)rect(c,between(0,319),between(0,145),1,1,['#262d46','#29314b','#394057'][i%3]);
    for(let j=0;j<10;j++){
      const x=between(12,306),y=between(15,65);
      rect(c,x-1,y,3,1,'#596079');rect(c,x,y-1,1,3,'#596079');rect(c,x,y,1,1,'#9a99a4');
    }
    for(let i=0;i<38;i++){
      const x=between(-20,320),y=between(37,105),w=between(4,15);
      poly(c,[[x-w,y+19],[x-w,y],[x-3,y],[x-3,y-4],[x+2,y-7],[x+6,y],[x+w,y],[x+w,137],[x-w,137]],'#20263b');
    }
    for(let i=0;i<40;i++){
      const x=between(-11,320),y=between(89,120);
      poly(c,[[x-10,143],[x-5,y+6],[x,y+6],[x+1,y],[x+4,y-4],[x+8,y+3],[x+11,142]],'#282c40');
    }
    for(let i=0;i<10;i++){
      const x=-12+i*36,y=85+Math.round(Math.sin(i*.7)*4);
      poly(c,[[x,y],[x+35,y],[x+35,125],[x+30,125],[x+30,y+12],[x+25,y+6],[x+12,y+6],[x+6,y+12],[x+6,125],[x,125]],'#25293b');
      rect(c,x,y,35,1,'#32364b');
    }
    rect(c,0,136,320,104,'#25283b');
    for(let j=0,y=136;y<240;j++){
      const h=3+j*1.2,w=Math.round(11+j*4);
      for(let i=-1;i<320/w+1;i++){const x=i*w+(j%2)*w/2,n=between(0,4);
        rect(c,x,y,w-2,h-1,['#303348','#323448','#2c2e43','#282b3e','#34364b'][n]);
        rect(c,x+2,y,w-5,1,'#393a4d');
        if(n%2)rect(c,x+between(1,w-5),y+2,3,1,'#454355');
      }
      y+=Math.ceil(h);
    }
    for(const [x,w,top] of [[64,49,141],[161,72,138],[259,49,141]]){
      poly(c,[[x-w/2,top],[x+w/2,top],[x+w/2+11,top+12],[x-w/2-11,top+12]],'#191e2d');
    }
    arch(c,63,134,51,66,1);arch(c,259,134,51,66,2);arch(c,160,130,72,91,0);
    for(const [px,py,idx] of [[63,143,1],[160,139,0],[259,143,2]]){
      const p=palettes[idx];c.save();c.globalAlpha=.36;
      for(let j=0;j<36;j++){const dy=between(0,23),dx=between(-17,17);rect(c,px+dx+Math.sign(dx)*dy*.12,py+dy,between(1,5),1,p[dy<7?2:1]);}
      c.restore();
    }
    function rock(x,y,w,h,shade){
      poly(c,[[x,y+h],[x+2,y+h/2],[x+w*.3,y+2],[x+w*.67,y],[x+w,y+h*.48],[x+w,y+h]],shade);
      poly(c,[[x+2,y+h/2],[x+w*.3,y+2],[x+w*.67,y],[x+w*.45,y+h*.45]],'#424152');
    }
    for(const side of [-1,1])for(let j=0;j<40;j++){
      const x=side<0?between(-12,32):between(286,320);rock(x,between(80,160),between(4,12),between(4,10),'#292b3c');
    }
    for(let i=0;i<38;i++){
      const x=between(0,319),l=between(4,17)+(Math.abs(x-160)/160)**4*36;
      poly(c,[[x-8,0],[x+9,0],[x+4,l*.46],[x+2,l*.46],[x,l],[x-2,l*.7],[x-4,l*.65]],'#202335');
      rect(c,x-3,3,2,l*.42,'#2a2b42');
    }
    function vine(x,y,len){
      for(let j=0;j<len;j++){
        x+=between(-1,1);rect(c,x,y+j*2,2,3,'#304c46');
        if(j%2===0){rect(c,x+(j%4?2:-2),y+j*2,3,2,'#466958');rect(c,x+(j%4?3:-2),y+j*2,1,1,'#6e8568');}
      }
    }
    for(let i=0;i<31;i++)vine(between(0,319),0,between(2,13));
    for(let i=0;i<18;i++){const x=between(0,319);if(x<35||x>284)vine(x,between(59,101),between(3,11));}
    function crystal(x,y,h,pal){
      poly(c,[[x-3,y],[x-4,y-h+4],[x,y-h],[x+3,y-h+5],[x+2,y]],pal[2]);
      poly(c,[[x,y-h+1],[x+2,y-h+5],[x+1,y-1],[x-1,y-2]],pal[3]);
    }
    for(const [x,y,idx] of [[20,147,1],[97,143,1],[219,143,2],[300,153,2],[115,140,0],[11,160,1]]){
      for(let j=0;j<3;j++)crystal(x+j*3,y+between(-1,1),between(4,10),palettes[idx]);
    }
    for(let i=0;i<120;i++){
      const x=between(0,319),y=between(143,190);
      if(x<42||x>280 || (x>90&&x<118))rect(c,x,y,between(1,3),1,'#536151');
    }
    cached=image;return image;
  }
  function lamp(c,x,y,t){
    rect(c,x-3,y+5,6,3,'#68504b');rect(c,x-2,y+8,4,8,'#4a3942');rect(c,x-3,y+15,6,2,'#7c5b48');
    const sway=Math.floor(Math.sin(t*3+x)*1.4);
    poly(c,[[x-3,y+4],[x-2,y],[x,y-4+sway],[x+2,y-1],[x+3,y+5]],'#e48d4b');
    rect(c,x-1,y,2,5,'#ffe5a0');
  }
  function scene(ctx,t,focus=-1) {
    ctx.save();ctx.scale(2,2);ctx.imageSmoothingEnabled=false;ctx.drawImage(backdrop(),0,0);
    const time=Nexo.reduced?0:t;
    const bob=Math.round(Math.sin(time*1.25)*1.5);
    icon(ctx,0,145,70+bob,30);icon(ctx,1,53,89-bob,21);icon(ctx,2,249,88+bob,22);
    for(const [x,y,idx] of [[63,122,1],[160,119,0],[259,122,2]]){
      for(let i=0;i<7;i++){
        const u=(time*4+i*7)%35,xx=x+Math.round(Math.sin(i*12.3+time*.2)*13);
        rect(ctx,xx,y-u,1,1,palettes[idx][i%3+2]);
      }
    }
    lamp(ctx,103,116,time);lamp(ctx,215,117,time);
    rect(ctx,147,169,25,3,'#191e2b');ctx.save();ctx.translate(148,147);ctx.scale(1.35,1.35);guide(ctx,0,0,1);ctx.restore();
    if(focus>=0){const xx=[160,63,259][focus];poly(ctx,[[xx-3,32+bob],[xx+3,32+bob],[xx,35+bob]],palettes[focus][3]);}
    ctx.restore();
  }
  function lab(ctx,sector){
    ctx.fillStyle='#0c1320';ctx.fillRect(0,0,640,480);
    ctx.fillStyle='#1f2a3a';
    for(let y=70;y<=359;y+=16)for(let x=15;x<640;x+=16)ctx.fillRect(x,y,1,1);
    ctx.strokeStyle=palettes[sector][1];ctx.lineWidth=2;ctx.strokeRect(22,75,596,278);
  }
  function tile(canvas,index){
    const c=canvas.getContext('2d');c.imageSmoothingEnabled=false;icon(c,index,1,1,30);
  }
  return {icon,piece,guide,guardian,scene,lab,tile,palettes};
})();
