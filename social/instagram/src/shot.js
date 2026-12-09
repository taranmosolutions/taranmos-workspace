const { chromium } = require('playwright');
const fs=require('fs');
(async()=>{
  const [,, start, end, out] = process.argv; fs.mkdirSync(out,{recursive:true});
  const b=await chromium.launch();const pg=await b.newPage({viewport:{width:1080,height:1920}});
  await pg.goto('file:///home/user/ig/mg/overlay.html');await pg.evaluate(()=>document.fonts.ready);
  for(let f=+start;f<+end;f++){await pg.evaluate(t=>window.render(t),f/30);
    await pg.screenshot({path:`${out}/o${String(f).padStart(4,'0')}.png`,omitBackground:true});}
  await b.close();})();
