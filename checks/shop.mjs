import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { openWallets } from '../wallet.js';

const dir = mkdtempSync(join(tmpdir(),'collect-shop-'));
const guest = 'a'.repeat(64);
const wallets = openWallets(dir);
wallets.award('test',[{account:'guest:'+guest,coins:20}]);
wallets.close();
const server = spawn(process.execPath,['server.js'],{
  env:{ PORT:'39008', RAILWAY_VOLUME_MOUNT_PATH:dir }, stdio:'inherit',
});
let browser;
try {
  browser = await chromium.launch({channel:'chrome'});
  const page = await browser.newPage({viewport:{width:360,height:740},locale:'es-ES'});
  page.setDefaultTimeout(10000);
  page.on('pageerror',error=>console.error(error));
  await page.route('**/firebase-config',route=>route.fulfill({json:{}}));
  await page.addInitScript(id=>sessionStorage.setItem('collect.guestWallet',id),guest);
  await page.addInitScript(() => {
    window.AudioContext = class extends AudioContext {
      constructor() {
        super();
        window.testAudio = this;
      }
      createBufferSource() {
        const source = super.createBufferSource();
        window.lastAudioSource = source;
        return source;
      }
    };
  });
  await page.goto('http://127.0.0.1:39008/');
  await page.click('#sound-button');
  await page.waitForFunction(()=>window.testAudio?.state === 'running' && window.lastAudioSource?.loop);
  assert.equal(await page.inputValue('#music-volume'),'10');
  await page.press('#music-volume','Home');
  await page.press('#effects-volume','End');
  await page.press('#effects-volume','Escape');
  await page.reload();
  assert.equal(await page.inputValue('#music-volume'),'0');
  assert.equal(await page.inputValue('#effects-volume'),'100');
  const fonts = await page.evaluate(async () => {
    const regular = await document.fonts.load('16px "Pixel Digivolve"', 'Àngels i col·lecció');
    const italic = await document.fonts.load('italic 48px "Pixel Digivolve"', 'COLLECT');
    return [regular.length,italic.length,document.documentElement.scrollWidth];
  });
  assert.deepEqual(fonts,[1,1,360]);
  await page.click('#open-shop');
  await page.click('#products [data-id="mint"]');
  await page.click('#purchase');
  await page.waitForSelector('#products [data-id="mint"] small:not(.coins)');
  await page.click('#purchase');
  await page.click('[data-group="accessory"]');
  await page.click('[data-id="frog"]');
  assert.ok(await page.isDisabled('#purchase'));
  assert.ok((await page.innerText('#shop-balance')).startsWith('10'));
  await page.reload();
  await page.setViewportSize({width:1280,height:800});
  await page.waitForSelector('#aura input[value="mint"]:enabled',{state:'attached'});
  await page.click('#customize');
  assert.ok(await page.isChecked('#aura input[value="mint"]'));
  await page.click('#cancel-avatar');
  await page.click('#open-shop');
  await page.click('[data-group="outfit"]');
  await page.click('[data-id="banana"]');
  assert.ok(await page.isDisabled('#purchase'));
  assert.ok((await page.innerText('#shop-balance')).startsWith('10'));

  await page.click('#close-shop');
  await page.fill('#name','Pou');
  await page.click('#entry [value="create"]');
  await page.waitForSelector('#copy:visible');
  await page.click('#language-button');
  await page.click('[data-lang="en"]');
  for (const [width,height] of [[1235,659],[1280,800],[720,480],[360,740],[320,568]]) {
    await page.setViewportSize({width,height});
    const [actions,lobby,language] = await Promise.all(
      ['#room-actions','#lobby','#language-button'].map(selector=>page.locator(selector).boundingBox())
    );
    assert.ok(actions.x >= 0 && actions.x + actions.width <= language.x, String(width));
    assert.ok(actions.x >= lobby.x + lobby.width || actions.y + actions.height <= lobby.y ||
      actions.y + actions.height <= (await page.locator('#lobby .eyebrow').boundingBox()).y, String(width));
  }
  // Comprovem el senyal de recollida amb la música silenciada.
  const soundPage = await browser.newPage();
  await soundPage.route('**/firebase-config',route=>route.fulfill({json:{}}));
  await soundPage.goto('http://127.0.0.1:39008/');
  const pickup = await soundPage.evaluate(async () => {
    const { setupAudio } = await import('/audio.js');
    document.querySelector('#music-volume').value = '0';
    const update = setupAudio();
    const before = { phase:'playing', round:1, players:[
      { id:'me', x:0, z:0, collected:[], delivered:[], score:0 },
    ]};
    const after = structuredClone(before);
    after.players[0].collected.push('apple');
    const original = window.AudioContext;
    try {
      const offline = new OfflineAudioContext(1,22050,44100);
      window.AudioContext = class { constructor() { return offline; } };
      document.querySelector('#effects-volume').dispatchEvent(new Event('input'));
      update(before,after,'me');
      const buffer = await offline.startRendering();
      return buffer.getChannelData(0).slice(2205,6615).some(v=>Math.abs(v)>0.03);
    } finally {
      window.AudioContext = original;
    }
  });
  assert.ok(pickup);
} finally {
  await browser?.close();
  server.kill();
  rmSync(dir,{recursive:true,force:true});
}
