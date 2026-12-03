'use strict';
const assert=require('node:assert/strict');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');

(async()=>{
  const browser=await chromium.launch({headless:true,...(process.env.BROWSER_CHANNEL?{channel:process.env.BROWSER_CHANNEL}:{})});
  try{
    const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.addInitScript(()=>{
      const connect=AudioNode.prototype.connect;
      AudioNode.prototype.connect=function(destination,...args){
        if(destination===this.context.destination){
          const analyser=this.context.createAnalyser();
          connect.call(this,analyser);
          window.mixedOutput=analyser;
        }
        return connect.call(this,destination,...args);
      };
      window.level=()=>{
        const samples=new Float32Array(window.mixedOutput.fftSize);
        window.mixedOutput.getFloatTimeDomainData(samples);
        return Math.sqrt(samples.reduce((sum,x)=>sum+x*x,0)/samples.length);
      };
    });
    await page.goto(pathToFileURL(resolve(__dirname,'../index.html')).href);
    assert.ok(await page.evaluate(()=>!window.mixedOutput && Nexo.frame.paused));
    await page.locator('#actions .primary').click();
    await page.waitForFunction(()=>window.mixedOutput && window.level()>.035);
    await page.locator('#sound-menu summary').click();
    await page.locator('#mute').click();
    await page.waitForFunction(()=>window.level()<.0001);
    await page.locator('#sound-test').click();
    await page.waitForFunction(()=>window.level()>.075);
    assert.match(await page.locator('#sound-status').innerText(),/Três notas/);
    const panel=await page.locator('.sound-panel').boundingBox();
    assert.ok(panel.x>=0 && panel.x+panel.width<=390);
    await page.locator('#volume').focus();await page.keyboard.press('Home');
    assert.equal(await page.evaluate(()=>Nexo.state.volume),1);
    await page.waitForTimeout(250);
    assert.ok(await page.evaluate(()=>window.level()<.005));
    await page.keyboard.press('End');await page.locator('#mute').click();
    await page.reload();await page.locator('#sound-menu summary').click();
    assert.deepEqual(await page.evaluate(()=>[Nexo.state.volume,Nexo.state.muted,!!window.mixedOutput]),[100,true,false]);
    await page.locator('#sound-test').click();
    await page.waitForFunction(()=>window.level()>.075);
    await page.evaluate(()=>window.mixedOutput.context.suspend());
    await page.locator('#sound-test').click();
    await page.waitForFunction(()=>window.mixedOutput.context.state==='running' && window.level()>.075);
    await page.waitForTimeout(1500);
    await page.waitForFunction(()=>window.level()>.035);
    assert.deepEqual(errors,[]);
    console.log('OK · sinal WebAudio na saída do jogo, trilha com movimento reduzido, três notas, silêncio, volume salvo e retomada após suspensão.');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
