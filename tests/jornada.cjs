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
    assert.equal(await phase(),'hub');
    assert.match(await page.locator('.guided').innerText(),/Entrar em Cubo/);
    await page.locator('#why').click();assert.equal(await page.locator('#modal p').count(),3);await close();await page.waitForFunction(()=>!!document.fullscreenElement);
    await page.locator('#doors button').nth(2).click();assert.match(await page.locator('#modal').innerText(),/Xadrez/);await close();
    await page.locator('#sound-menu summary').click();await page.locator('#mute').click();await page.locator('#sound-menu summary').click();await page.locator('#safe').check({force:true});
    await primary();await primary();
    await page.evaluate(()=>{
      const question=Nexo.battle.question;
      Nexo.battle.question=(...args)=>{
        const q=question(...args);
        window.expectedAnswer=q.a;
        return q;
      };
    });
    for(let s=0;s<3;s++){
      assert.equal(await phase(),'demo');
      const tabs=await page.locator('.tabbar button').count();
      for(let tab=0;tab<tabs;tab++){
        assert.equal(await page.evaluate(()=>Nexo.state.tab),tab);
        assert.equal(await page.locator('.tool-row .guided').count(),1);
        if(s===0){
          if(tab===0){
            await click('R');assert.match(await page.locator('.guided').innerText(),/Enfrentar guardião/);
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
          for(const range of await page.locator('.tool-row input[type=range]').all()){await range.click();}
          if(tab===1)await click('Próxima solução');if(tab===4)await click('Inverter a ordem');
          await click('Ver resultado');await click('Recomeçar');
        }else{
          if(tab===0){await click('Ver baralho completo');assert.match(await page.locator('.readout').innerText(),/108 \/ 108/);await click('Contar de novo');}
          if(tab===1){await page.locator('select').last().selectOption('0');assert.match(await page.locator('.readout').innerText(),/35 de 107/);}
          if(tab===2){await click('Nova amostra');await page.locator('#step').click();assert.match(await page.locator('.readout').innerText(),/50 mãos/);}
        }
        await page.locator('#why').click();await close();
        if(tab+1<tabs)await click('Próximo experimento');else await primary();
      }
      assert.equal(await phase(),'battle');await click('Fórmulas');await close();await click('Explorar');await primary();
      for(let turn=0;turn<8 && await phase()==='battle';turn++){
        await click('Atacar');
        const answers=page.locator('#encounter .answers button');
        const values=await answers.allTextContents();
        assert.equal(new Set(values).size,3);
        const correct=String(await page.evaluate(()=>window.expectedAnswer));
        assert.ok(values.includes(correct));
        const miss=s===0 && turn===0;
        await click(miss?values.find(value=>value!==correct):correct);
        if(miss)assert.match(await page.locator('#encounter').innerText(),/Errou/);
        await click('Continuar');
        if(await page.evaluate(()=>Nexo.battle.active())){
          await page.locator('#why').click();await close();
          await page.evaluate(()=>{for(let i=0;i<380;i++)Nexo.advance(1/60);});
        }
      }
      assert.equal(await phase(),'summary');await primary();
      if(s<2){await primary();await primary();}
    }
    assert.equal(await phase(),'final');assert.equal(await page.evaluate(()=>Nexo.state.done),3);
    await click('Uno');assert.match(await page.locator('#encounter').innerText(),/35,5%/);
    await primary();await page.locator('#doors button').first().click();await page.locator('#present').click();
    await click('Próxima etapa');assert.equal(await phase(),'demo');
    await click('Etapa anterior');assert.equal(await phase(),'lesson');
    await primary();await primary();await click('Pular batalha');assert.equal(await phase(),'summary');
    await page.locator('#full').click();await page.waitForFunction(()=>!document.fullscreenElement);
    await page.locator('#present').click();
    await page.setViewportSize({width:390,height:844});await page.emulateMedia({reducedMotion:'reduce'});
    await page.evaluate(()=>localStorage.clear());await page.reload();await page.locator('#actions .primary').waitFor();
    assert.equal(await page.evaluate(()=>Nexo.frame.paused),true);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    assert.match(await page.locator('#speech').innerText(),/porta/i);
    await primary();await primary();
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    await click('R');assert.equal(await page.locator('#step.guided').count(),1);await page.locator('#step').click();
    await primary();await click('Atacar');
    assert.equal(await page.locator('.answers button:visible').count(),3);
    await page.locator('.answers button').first().click();
    assert.ok(await page.getByRole('button',{name:'Continuar'}).isVisible());
    await page.reload();assert.equal(await phase(),'battle');
    assert.deepEqual(errors,[]);console.log('OK · fluxo file:// completo, desafios, demos, salvamento, apresentação, redução de movimento, tela cheia e 390 × 844. Console limpo.');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
