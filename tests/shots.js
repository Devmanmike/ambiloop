const { chromium } = require('/workspace/pw-tools/node_modules/playwright-core');
const URL=process.argv[2]||'http://127.0.0.1:18431/index.html';
(async()=>{
  const b = await chromium.launch({executablePath:'/usr/bin/google-chrome', args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
  for (const [name,opts] of [['desktop-1280',{viewport:{width:1280,height:900}}],['mobile-412',{viewport:{width:412,height:915},deviceScaleFactor:2,isMobile:true,hasTouch:true,userAgent:'Mozilla/5.0 (Linux; Android 14; SM-A156U) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Mobile Safari/537.36'}]]){
    const ctx = await b.newContext(opts); const p = await ctx.newPage();
    await p.goto(URL); await p.waitForFunction('window.__ready===true');
    await p.selectOption('#anim','dust'); await p.waitForTimeout(800);
    await p.screenshot({path:`/workspace/ambiloop/screenshots/${name}-home.png`, fullPage:true}); await p.screenshot({path:`/workspace/ambiloop/screenshots/${name}-viewport.png`});
    await p.click('#play'); await p.evaluate(()=>AmbiLoop.setLen(30)); await p.selectOption('#anim','none');
    await p.click('#export'); await p.waitForFunction('window.__lastExport'); await p.waitForTimeout(1000);
    await p.screenshot({path:`/workspace/ambiloop/screenshots/${name}-after-export.png`, fullPage:true});
    console.log(name, await p.evaluate(()=>JSON.stringify({sw:document.documentElement.scrollWidth,cw:document.documentElement.clientWidth})));
    await ctx.close();
  }
  await b.close();
})();
