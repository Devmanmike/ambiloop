const { chromium } = require('/workspace/pw-tools/node_modules/playwright-core');
const fs=require('fs');
const [,, fmt='video', lenSec='30', anim='none', fade='0', tag='t1', res='1280x720', url='http://127.0.0.1:18431/index.html'] = process.argv;
(async()=>{
  const b = await chromium.launch({executablePath:'/usr/bin/google-chrome', args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
  const ctx = await b.newContext({acceptDownloads:true, viewport:{width:1280,height:900}});
  const p = await ctx.newPage();
  p.on('console',m=>{ if(m.type()==='error'||m.type()==='warning') console.log('console.'+m.type(), m.text())});
  p.on('pageerror',e=>console.log('PAGEERROR',e.message));
  if(process.env.VQA) await p.addInitScript(v=>{window.__vqa=+v},process.env.VQA); await p.goto(url);
  await p.waitForFunction('window.__ready===true',null,{timeout:30000});
  await p.selectOption('#fmt',fmt); await p.selectOption('#res',res); await p.selectOption('#anim',anim); await p.selectOption('#fade',fade);
  await p.evaluate(s=>AmbiLoop.setLen(+s), lenSec);
  // loop unit WAV
  const [d0] = await Promise.all([p.waitForEvent('download'), p.click('#loopWav')]);
  await d0.saveAs(`/workspace/ambiloop/out/loopunit.wav`);
  const t0=Date.now();
  await p.click('#export');
  await p.waitForFunction('window.__lastExport||window.__exportError',null,{timeout:3600*1000, polling:1000});
  const info = await p.evaluate(()=>JSON.stringify({le:window.__lastExport,err:window.__exportError}));
  console.log(info, 'wall', (Date.now()-t0)/1000);
  const le = JSON.parse(info).le;
  if (le){
    const [d] = await Promise.all([p.waitForEvent('download'), p.click('#dlLink')]);
    const out = `/workspace/ambiloop/out/${tag}.${le.name.split('.').pop()}`;
    await d.saveAs(out); console.log('saved', out, fs.statSync(out).size);
    await p.waitForTimeout(1500);
    console.log('player', await p.evaluate(()=>{const m=document.getElementById('resMedia');return JSON.stringify({dur:m.duration,err:m.error&&m.error.message,rs:m.readyState,w:m.videoWidth,h:m.videoHeight})}));
    await p.screenshot({path:`/workspace/ambiloop/out/${tag}-ui.png`,fullPage:true});
  }
  await b.close();
})();
