const { chromium } = require('playwright');
const { once } = require('node:events');
const assert = require('node:assert/strict');
const fs = require('node:fs');

async function run() {
  const { app } = await import('../server/app.mjs');
  const server = app().listen(0, '127.0.0.1');
  await once(server, 'listening');
  const base = 'http://127.0.0.1:' + server.address().port + '/';
  const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/chromium' });
  const errors = [];
  try {
    for (const width of [390, 320, 360, 412]) {
      const height = width === 320 ? 640 : 844;
      const p = await browser.newPage({ viewport: {width, height}, isMobile: true, hasTouch: true,
        reducedMotion: width === 390 ? 'no-preference' : 'reduce', locale: 'pt-BR' });
      p.on('pageerror', e => errors.push(e.message));
      p.setDefaultTimeout(4000);
      await p.route('**/*', r => {
        if (process.env.HTML && r.request().isNavigationRequest())
          return r.fulfill({path: process.env.HTML, contentType: 'text/html'});
        return r.request().url().startsWith(base) ? r.continue() : r.fulfill({json:{settings:{}, notices:[]}});
      });
      const client = await p.context().newCDPSession(p);
      const shot = async name => {
        await p.waitForTimeout(260);
        if (!process.env.CAPTURES) return;
        fs.mkdirSync(process.env.CAPTURES, {recursive:true});
        await p.screenshot({path:process.env.CAPTURES+'/'+name+'-'+width+'.png'});
      };
      async function swipe(s, dir, dy = 0) {
        const b = await p.locator(s).first().boundingBox();
        const x = b.x + b.width * (s === '#sc' ? .29 : dir > 0 ? .22 : .78);
        const y = b.y + Math.min(112,b.height * .5);
        for(let i=0;i<=6;i++) {
          await p.waitForTimeout(18);
          await client.send('Input.dispatchTouchEvent',{type:i?'touchMove':'touchStart',
            touchPoints:[{x:x+dir*i*(s === '#sc' ? 12 : 20),y:y+i*dy}]});
        }
        await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
        await p.waitForTimeout(380);
      }
      await p.goto(base);
      await p.tap('.ctas [data-route=new]');
      await p.waitForSelector('.stage:not([inert])');
      if(width!==390) await p.evaluate(()=>document.documentElement.requestFullscreen = () => Promise.reject(new Error('unsupported')));
      await p.tap('#fsBtn');
      await p.waitForSelector('.stage.immersive');
      await shot('imersivo');
      assert(await p.locator('#fsBtn').isVisible());
      await swipe('#pnav', -1);
      await p.waitForSelector('#sc');
      assert(await p.isVisible('#sc'));
      await swipe('#sc',0,-14);
      assert(await p.locator('#sc').evaluate(e=>e.scrollTop>0));
      await swipe('#sc',-1);
      assert(await p.isVisible('.main-tabs'));
      await swipe('.main-tabs',-1);
      assert(await p.isVisible('.main-tabs .on[data-i=anot]'));
      await swipe('#pnav',1);
      assert(await p.isVisible('#sc'));
      await p.tap('#fsBtn');
      await p.waitForSelector('.stage.immersive',{state:'detached'});
      await p.tap('[data-a=inicio]:visible');
      await swipe('.record-bars',-1);
      await p.waitForSelector('.agent-menu');
      await shot('gestao');
      await p.tap('#dlg .dlg-x');
      await p.tap('#goHome');
      await p.tap('.tile[data-route=books]');
      await shot('biblioteca');
      const box = await p.locator('#panel').boundingBox();
      assert(Math.abs(box.y+box.height-height)<2);
      await p.close();
      console.log('Gestos OK',width);
    }
    assert.deepEqual(errors,[]);
  } finally {
    await browser.close();
    server.close();
  }
}
run().catch(e=>{ console.error(e); process.exitCode=1; });
