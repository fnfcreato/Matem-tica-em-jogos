'use strict';
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {resolve}=require('node:path');
const {chromium}=require('playwright');
const url=pathToFileURL(resolve(__dirname,'../index.html')).href;
(async()=>{
  const browser=await chromium.launch({headless:true,...(process.env.BROWSER_CHANNEL?{channel:process.env.BROWSER_CHANNEL}:{})});
  try{
    const page=await browser.newPage({viewport:{width:1280,height:720}});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
    page.on('requestfailed',r=>errors.push(r.url()+' '+r.failure()?.errorText));
    const click=async name=>page.getByRole('button',{name,exact:true}).click();
    const phase=()=>page.evaluate(()=>Nexo.state.phase);
    const primary=()=>page.locator('#actions .primary').click();
    const close=()=>page.locator('#close-modal').click();
    await page.goto(url);await page.locator('#actions .primary').waitFor();
    assert.equal(await phase(),'intro');
    assert.match(await page.locator('.guided').innerText(),/Iniciar jornada/);
    await page.locator('#why').click();assert.equal(await page.locator('#modal p').count(),3);await page.keyboard.press('Escape');
    await page.locator('#doors button').nth(2).click();assert.match(await page.locator('#modal').innerText(),/Xadrez/);await close();
    await page.locator('#sound-menu summary').click();await page.locator('#mute').click();await page.locator('#sound-menu summary').click();await page.locator('#safe').check({force:true});
    await primary();assert.equal(await phase(),'hub');await primary();await primary();await primary();
    const answers=[[1,0,2],[1,2,0],[0,1,2]];
    for(let s=0;s<3;s++){
      assert.equal(await phase(),'demo');
      const tabs=await page.locator('.tabbar button').count();
      for(let tab=0;tab<tabs;tab++){
        assert.equal(await page.evaluate(()=>Nexo.state.tab),tab);
        assert.equal(await page.locator('.tool-row .guided').count(),1);
        if(s===0){
          if(tab===0){
            await click('R');assert.match(await page.locator('.guided').innerText(),/Próximo experimento/);
            await page.locator('#step').click();assert.match(await page.locator('.readout').innerText(),/ímpar/);
            await click('Desfazer');await page.locator('#step').click();assert.match(await page.locator('.readout').innerText(),/Cantos par/);
            await page.locator('select').selectOption('2');await click('F');await page.locator('#step').click();
            await click('Embaralhar');await page.locator('#step').click();await click('Reiniciar cubo');
            const b=await page.locator('#game').boundingBox();await page.mouse.move(b.x+b.width/2,b.y+b.height*.4);await page.mouse.down();await page.mouse.move(b.x+b.width*.65,b.y+b.height*.45);await page.mouse.up();
          }else {
            await page.locator('.tool-row button').first().click();await page.locator('#step').click();
            if(tab===1){await click('Reiniciar cubo');await click('Percorrer ciclo');}
          }
        }else if(s===1){
          await page.locator('#step').click();
          for(const range of await page.locator('.tool-row input[type=range]').all()){await range.focus();await range.press('ArrowRight');}
          if(tab===1)await click('Próxima solução');if(tab===4)await click('Inverter a ordem');
          await click('Ver resultado');await click('Recomeçar');
        }else{
          if(tab===0){await click('Ver baralho completo');assert.match(await page.locator('.readout').innerText(),/108 \/ 108/);await click('Contar de novo');}
          if(tab===1){await page.locator('select').last().selectOption('0');assert.match(await page.locator('.readout').innerText(),/35 de 107/);}
          if(tab===2){await click('Nova amostra');await page.locator('#step').click();assert.match(await page.locator('.readout').innerText(),/50 mãos/);}
        }
        await page.locator('#why').click();await close();await primary();
      }
      assert.equal(await phase(),'battle');await click('Fórmulas');await close();await click('Explorar');await primary();
      for(let q=0;q<3;q++){
        await click('Resolver');
        assert.equal(await page.locator('#encounter .options.guided').count(),1);
        if(s===0 && q===0){
          await page.locator('#encounter .options button').nth(0).click();await click('Continuar');
          await page.evaluate(()=>{for(let i=0;i<380;i++)Nexo.advance(1/60);});await click('Continuar');await click('Resolver');
        }
        await page.locator('#encounter .options button').nth(answers[s][q]).click();
        assert.equal(await page.evaluate(()=>Nexo.state.score),q+1);await click('Continuar');
        assert.ok(await page.evaluate(()=>Nexo.battle.active()));await page.keyboard.down('d');
        await page.locator('#why').click();assert.ok(await page.locator('#modal').isVisible());await close();await page.keyboard.up('d');
        await page.evaluate(()=>{for(let i=0;i<380;i++)Nexo.advance(1/60);});await click('Continuar');
        if(q===0){await page.reload();await page.locator('#actions .primary').waitFor();assert.equal(await page.evaluate(()=>Nexo.state.score),1);}
      }
      await click('Poupar');assert.equal(await phase(),'summary');await primary();
      if(s<2){await primary();await primary();await primary();}
    }
    assert.equal(await phase(),'final');assert.equal(await page.evaluate(()=>Nexo.state.done),3);
    await click('Uno');assert.match(await page.locator('#encounter').innerText(),/35,5%/);
    await primary();await page.locator('#doors button').first().click();await page.locator('#present').click();
    await page.keyboard.press('ArrowRight');assert.equal(await phase(),'lesson');await page.keyboard.press('ArrowLeft');assert.equal(await phase(),'hook');
    await page.keyboard.press('ArrowRight');await page.keyboard.press('ArrowRight');await click('Ir à batalha');await click('Pular batalha');assert.equal(await phase(),'summary');
    await page.keyboard.press('f');assert.ok(await page.evaluate(()=>!!document.fullscreenElement));await page.keyboard.press('f');
    await page.locator('#present').click();
    await page.setViewportSize({width:390,height:844});await page.emulateMedia({reducedMotion:'reduce'});
    await page.evaluate(()=>localStorage.clear());await page.reload();await page.locator('#actions .primary').waitFor();
    assert.equal(await page.evaluate(()=>Nexo.frame.paused),true);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    assert.match(await page.locator('#speech').innerText(),/portal/i);
    await primary();await primary();await primary();await primary();
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    await click('R');assert.equal(await page.locator('#step.guided').count(),1);await page.locator('#step').click();
    await click('Ir à batalha');await click('Resolver');await page.locator('.options button').nth(1).click();await click('Continuar');
    const touch=await page.context().newCDPSession(page);
    await touch.send('Emulation.setTouchEmulationEnabled',{enabled:true});
    const left=page.locator('[data-dir=left]');await left.scrollIntoViewIfNeeded();
    const box=await left.boundingBox();
    await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:box.x+box.width/2,y:box.y+box.height/2}]});
    assert.ok(await page.evaluate(()=>Nexo.keys.has('left')));
    await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    assert.ok(await page.evaluate(()=>!Nexo.keys.has('left')));
    assert.ok(await page.locator('#joystick').isVisible());
    assert.deepEqual(errors,[]);console.log('OK · fluxo file:// completo, desafios, demos, salvamento, apresentação, redução de movimento, tela cheia e 390 × 844. Console limpo.');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
