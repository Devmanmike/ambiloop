const { chromium } = require('/workspace/pw-tools/node_modules/playwright-core'); const fs=require('fs');
(async()=>{
  const b = await chromium.launch({executablePath:'/usr/bin/google-chrome', args:['--no-sandbox']});
  const p = await b.newPage(); await p.goto('http://127.0.0.1:18431/index.html'); await p.waitForFunction('window.__ready===true');
  const r = await p.evaluate(()=>{ const enc=a=>{const u=new Uint8Array(a.buffer,a.byteOffset,a.byteLength);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s)};
    const S=AmbiLoop.S; return {clip:[enc(S.clip.ch[0]),enc(S.clip.ch[1])], unit:[enc(S.unit.ch[0]),enc(S.unit.ch[1])], L:S.unit.L, X:S.unit.X}; });
  for (const [k,v] of [['clip0',r.clip[0]],['clip1',r.clip[1]],['unit0',r.unit[0]],['unit1',r.unit[1]]]) fs.writeFileSync(`/workspace/ambiloop/out/${k}.f32`, Buffer.from(v,'base64'));
  console.log(r.L, r.X); await b.close();
})();
