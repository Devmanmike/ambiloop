const { chromium } = require('/workspace/pw-tools/node_modules/playwright-core');
(async()=>{
  const b = await chromium.launch({executablePath:'/usr/bin/google-chrome', args:['--no-sandbox']});
  const p = await b.newPage();
  p.on('pageerror',e=>console.log('PAGEERROR',e.message));
  await p.goto('about:blank');
  await p.goto('http://127.0.0.1:18431/index.html');
  await p.waitForTimeout(3000);
  console.log(await p.evaluate(async()=>{
    const out={};
    const t=performance.now();
    try{ out.opus = JSON.stringify(await Promise.race([AudioEncoder.isConfigSupported({codec:'opus',sampleRate:48000,numberOfChannels:2,bitrate:96000}), new Promise(r=>setTimeout(()=>r('timeout'),3000))])); }catch(e){out.opus='err '+e}
    try{ out.vp9 = JSON.stringify(await Promise.race([VideoEncoder.isConfigSupported({codec:'vp09.00.10.08',width:1280,height:720,bitrate:500000,framerate:1}), new Promise(r=>setTimeout(()=>r('timeout'),3000))])); }catch(e){out.vp9='err '+e}
    out.t=performance.now()-t; out.ready=window.__ready; out.pill=document.getElementById('capPill').textContent; out.info=document.getElementById('clipInfo').textContent;
    return JSON.stringify(out);
  }));
  await b.close();
})();
