const { chromium } = require('/workspace/pw-tools/node_modules/playwright-core');
(async()=>{ const b = await chromium.launch({executablePath:'/usr/bin/google-chrome', args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
 for (const url of ['file:///workspace/ambiloop/index.html','http://127.0.0.1:18431/index.html']) for (let i=0;i<3;i++){
  const p = await b.newPage(); await p.goto(url); await p.waitForFunction('window.__ready===true'); await p.click('#play');
  const vals=[]; for(let k=0;k<10;k++){ await p.waitForTimeout(300); vals.push(await p.evaluate(()=>+parseFloat(document.getElementById('lvl').style.width).toFixed(0))); }
  console.log(url.slice(0,4), vals.join(',')); await p.close(); }
 await b.close(); })();
