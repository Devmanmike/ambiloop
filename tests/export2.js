const { chromium } = require('/workspace/pw-tools/node_modules/playwright-core'); const fs=require('fs');
(async()=>{
  const b = await chromium.launch({executablePath:'/usr/bin/google-chrome', args:['--no-sandbox']});
  const ctx = await b.newContext({acceptDownloads:true}); const p = await ctx.newPage();
  p.on('pageerror',e=>console.log('PAGEERROR',e.message)); p.on('console',m=>{if(m.type()==='error')console.log(m.text())});
  await p.goto('http://127.0.0.1:18431/index.html'); await p.waitForFunction('window.__ready===true');
  await p.setInputFiles('#audioFile','/workspace/ambiloop/out/mismatch.wav');
  await p.waitForFunction("AmbiLoop.S.clip && AmbiLoop.S.clip.name==='mismatch.wav'");
  await p.fill('#xf','3'); await p.dispatchEvent('#xf','input');   // 3 s crossfade
  console.log(await p.evaluate(()=>document.getElementById('clipInfo').innerText+' | '+document.getElementById('loopInfo').innerText));
  await p.selectOption('#fade','0'); await p.selectOption('#fmt','audio'); await p.evaluate(()=>AmbiLoop.setLen(50));
  await p.evaluate(()=>{const S=AmbiLoop.S; window.__d={L:S.unit.L}});
  const enc=a=>a; 
  const r = await p.evaluate(()=>{const e=a=>{const u=new Uint8Array(a.buffer,a.byteOffset,a.byteLength);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s)};const S=AmbiLoop.S;return {c:e(S.clip.ch[0]),u:e(S.unit.ch[0]),L:S.unit.L}});
  fs.writeFileSync('/workspace/ambiloop/out/mm_clip0.f32',Buffer.from(r.c,'base64')); fs.writeFileSync('/workspace/ambiloop/out/mm_unit0.f32',Buffer.from(r.u,'base64'));
  await p.click('#export'); await p.waitForFunction('window.__lastExport||window.__exportError');
  const [d]=await Promise.all([p.waitForEvent('download'),p.click('#dlLink')]); await d.saveAs('/workspace/ambiloop/out/mm.webm');
  console.log(await p.evaluate(()=>JSON.stringify(window.__lastExport||window.__exportError)), r.L);
  await b.close();
})();
