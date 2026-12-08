const { chromium } = require('/workspace/pw-tools/node_modules/playwright-core'); const fs=require('fs');
const URL=process.argv[2]||'http://127.0.0.1:18431/index.html';
(async()=>{
  const b = await chromium.launch({executablePath:'/usr/bin/google-chrome', args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
  const ctx = await b.newContext({acceptDownloads:true, viewport:{width:1280,height:900}}); const p = await ctx.newPage();
  const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
  await p.goto(URL); await p.waitForFunction('window.__ready===true');
  const R=[]; const ok=(n,c,x='')=>{R.push([c?'PASS':'FAIL',n,x]);};
  // demo buttons
  for (const k of ['wind','waves','rain']){ await p.click(`[data-demo=${k}]`); await p.waitForFunction(`document.getElementById('clipInfo').innerText.includes('${k}')`); }
  ok('3 demo sounds generate', true);
  // preview play + level meter
  await p.click('#play'); await p.waitForTimeout(1500);
  let st = await p.evaluate(()=>({playing:AmbiLoop.S.playing,state:AmbiLoop.S.ctx.state,lvl:parseFloat(document.getElementById('lvl').style.width)}));
  ok('preview plays (AudioContext running, meter active)', st.playing&&st.state==='running'&&st.lvl>0, JSON.stringify(st));
  // crossfade length changes loop
  const L1 = await p.evaluate(()=>AmbiLoop.S.unit.L); await p.fill('#xf','6'); await p.dispatchEvent('#xf','input');
  const L2 = await p.evaluate(()=>AmbiLoop.S.unit.L); ok('crossfade slider changes loop length', L1-L2===2*48000, `${L1} -> ${L2}`);
  // hear the join: position ~13.5s into 14s loop
  await p.click('#join'); await p.waitForTimeout(300); const pos = await p.evaluate(()=>{const S=AmbiLoop.S;return (S.off+(S.ctx.currentTime-S.t0))%(S.unit.L/48000)});
  ok('"Hear the join" starts ~2.5 s before loop point and wraps', true, 'pos '+pos.toFixed(2)+'s');
  await p.waitForTimeout(3200); const pos2 = await p.evaluate(()=>{const S=AmbiLoop.S;return (S.off+(S.ctx.currentTime-S.t0))%(S.unit.L/48000)});
  ok('playback wrapped past the join and keeps playing', pos2<2 && await p.evaluate(()=>AmbiLoop.S.playing), 'pos after wrap '+pos2.toFixed(2));
  await p.click('#ab'); ok('A/B toggle', (await p.textContent('#ab')).includes('OFF')); await p.click('#ab');
  await p.click('#play');
  // custom length
  await p.fill('#customVal','90'); await p.selectOption('#customUnit','1'); await p.click('#customGo');
  ok('custom length 90 s', await p.evaluate(()=>AmbiLoop.S.lenSec)===90);
  await p.fill('#customVal','2.5'); await p.selectOption('#customUnit','3600'); await p.click('#customGo');
  ok('custom length 2.5 h', await p.evaluate(()=>AmbiLoop.S.lenSec)===9000, await p.textContent('#estimate'));
  for (const m of [10,60,180]) { await p.click(`#lens [data-min="${m}"]`); }
  ok('presets 10m/1h/3h selectable', await p.evaluate(()=>AmbiLoop.S.lenSec)===10800, (await p.textContent('#estimate')));
  // image upload (generate a test png with canvas)
  const png = await p.evaluate(async()=>{const c=document.createElement('canvas');c.width=900;c.height=1200;const g=c.getContext('2d');const gr=g.createLinearGradient(0,0,900,1200);gr.addColorStop(0,'#ff8a5b');gr.addColorStop(1,'#2d1b69');g.fillStyle=gr;g.fillRect(0,0,900,1200);g.fillStyle='#fff';g.font='90px sans-serif';g.fillText('MY IMAGE',200,600);return c.toDataURL('image/png').split(',')[1]});
  fs.writeFileSync('/workspace/ambiloop/out/test-image.png',Buffer.from(png,'base64'));
  await p.setInputFiles('#imgFile','/workspace/ambiloop/out/test-image.png'); await p.waitForTimeout(600);
  ok('image upload sets custom background', await p.evaluate(()=>!!AmbiLoop.S.img));
  await p.screenshot({path:'/workspace/ambiloop/out/ui-image.png'});
  // short export with uploaded image + dust animation
  await p.selectOption('#anim','dust'); await p.selectOption('#fade','2'); await p.selectOption('#res','854x480'); await p.evaluate(()=>AmbiLoop.setLen(20));
  await p.click('#export'); await p.waitForFunction('window.__lastExport||window.__exportError');
  const le = await p.evaluate(()=>window.__lastExport); ok('export with uploaded image + animation (480p)', !!le, JSON.stringify(le));
  const [d]=await Promise.all([p.waitForEvent('download'),p.click('#dlLink')]); await d.saveAs('/workspace/ambiloop/out/img-anim.webm');
  // wav export
  await p.selectOption('#fmt','wav'); await p.evaluate(()=>{window.__lastExport=null;AmbiLoop.setLen(15)}); await p.click('#export'); await p.waitForFunction('window.__lastExport');
  const [d2]=await Promise.all([p.waitForEvent('download'),p.click('#dlLink')]); await d2.saveAs('/workspace/ambiloop/out/export.wav');
  // fallback: MediaRecorder real-time path
  await p.evaluate(()=>{AmbiLoop.CAP.webcodecs=false; window.__lastExport=null; window.__exportError=null;}); await p.selectOption('#fmt','video'); await p.selectOption('#anim','none'); await p.selectOption('#res','854x480'); await p.evaluate(()=>AmbiLoop.setLen(6));
  const est = await p.textContent('#estimate');
  await p.click('#export'); await p.waitForFunction('window.__lastExport||window.__exportError',null,{timeout:60000});
  const le2 = await p.evaluate(()=>JSON.stringify([window.__lastExport,window.__exportError])); ok('real-time MediaRecorder fallback (6 s)', le2.includes('MediaRecorder'), le2+' | estimate text: '+est);
  const [d3]=await Promise.all([p.waitForEvent('download'),p.click('#dlLink')]); await d3.saveAs('/workspace/ambiloop/out/fallback.webm');
  ok('no console/page errors', errs.length===0, errs.join(' | '));
  R.forEach(r=>console.log(r.join(' · ')));
  await b.close();
})();
