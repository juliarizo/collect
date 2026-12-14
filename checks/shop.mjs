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
  await page.goto('http://127.0.0.1:39008/');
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
} finally {
  await browser?.close();
  server.kill();
  rmSync(dir,{recursive:true,force:true});
}
