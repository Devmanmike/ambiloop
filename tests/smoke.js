const { chromium } = require('/workspace/pw-tools/node_modules/playwright-core');
(async()=>{
  const b = await chromium.launch({executablePath:'/usr/bin/google-chrome', args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
  const p = await b.newPage({viewport:{width:1280,height:900}});
  p.on('console',m=>console.log('console.'+m.type(), m.text()));
  p.on('pageerror',e=>console.log('PAGEERROR',e.message));
  await p.goto('http://127.0.0.1:18431/index.html');
  await p.waitForFunction('window.__ready===true',null,{timeout:30000});
  console.log(await p.evaluate(()=>JSON.stringify({cap:AmbiLoop.CAP, secure:isSecureContext, pill:document.getElementById('capPill').textContent, info:document.getElementById('loopInfo').textContent})));
  await p.click('#play'); await p.waitForTimeout(1200);
  console.log(await p.evaluate(()=>JSON.stringify({playing:AmbiLoop.S.playing, state:AmbiLoop.S.ctx.state, lvl:document.getElementById('lvl').style.width})));
  await p.screenshot({path:'/workspace/ambiloop/screenshots/smoke.png', fullPage:true});
  await b.close();
})();
