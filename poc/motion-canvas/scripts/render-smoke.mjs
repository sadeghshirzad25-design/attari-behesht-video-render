import {chromium} from 'playwright';
import {access, readdir, stat} from 'node:fs/promises';
import path from 'node:path';

const baseURL = process.env.MOTION_CANVAS_URL ?? 'http://127.0.0.1:9000';
const outputDir = path.resolve('output');
const browser = await chromium.launch({headless: true, args: ['--no-sandbox']});
let page;
try {
  const context = await browser.newContext({viewport: {width: 1440, height: 1000}, acceptDownloads: true});
  page = await context.newPage();
  page.setDefaultTimeout(120000);
  page.on('console', msg => console.log('BROWSER CONSOLE:', msg.type(), msg.text()));
  page.on('pageerror', err => console.log('BROWSER PAGE ERROR:', err.message));
  page.on('download', download => console.log('BROWSER DOWNLOAD:', download.suggestedFilename()));
  await page.goto(baseURL, {waitUntil: 'domcontentloaded'});
  await page.locator('#settings-pane').waitFor({state: 'attached', timeout: 120000});

  const numeric = page.locator('#settings-pane input[type="number"]');
  const before = await numeric.evaluateAll(nodes => nodes.map(n => ({value:n.value, outer:n.outerHTML})));
  console.log('Numeric controls before:', JSON.stringify(before));

  // Set portrait output to 1080 x 1920 using the actual width/height controls.
  for (let i = 0; i < await numeric.count(); i++) {
    const input = numeric.nth(i);
    const value = await input.inputValue().catch(() => '');
    if (value === '1920') await input.fill('1080');
    else if (value === '1080') await input.fill('1920');
  }
  console.log('Numeric controls after:', await numeric.evaluateAll(nodes => nodes.map(n => n.value)));

  const selects = page.locator('#settings-pane select');
  const selectCount = await selects.count();
  let ffmpegSelected = false;
  const selectInventory = [];
  for (let i = 0; i < selectCount; i++) {
    const select = selects.nth(i);
    const options = await select.locator('option').allTextContents();
    selectInventory.push(options);
    if (options.some(option => /30\s*FPS/i.test(option))) {
      const thirty = options.find(option => /30\s*FPS/i.test(option));
      await select.selectOption({label: thirty});
    }
    const ffmpegOption = options.find(option => /ffmpeg|video/i.test(option));
    if (ffmpegOption) {
      await select.selectOption({label: ffmpegOption});
      ffmpegSelected = true;
      break;
    }
  }
  console.log('Exporter selector inventory:', JSON.stringify(selectInventory));
  if (!ffmpegSelected) throw new Error('FFmpeg exporter option was not exposed.');

  await page.locator('#render').waitFor({state: 'visible', timeout: 120000});
  console.log('Render button before click:', await page.locator('#render').evaluate(n => n.outerHTML));
  await page.locator('#render').click();
  await page.waitForFunction(() => {
    const button = document.querySelector('#render');
    return button && button.getAttribute('data-rendering') === 'true';
  }, {timeout: 30000});
  console.log('Render started.');
  await page.waitForFunction(() => {
    const button = document.querySelector('#render');
    return button && button.getAttribute('data-rendering') !== 'true';
  }, null, {timeout: 360000});
  console.log('Render button after completion:', await page.locator('#render').evaluate(n => n.outerHTML));

  const found = [];
  for (let attempt = 0; attempt < 30; attempt++) {
    try {
      const files = await readdir(outputDir, {recursive: true});
      for (const file of files) {
        const full = path.join(outputDir, String(file));
        try {
          const info = await stat(full);
          if (info.isFile()) found.push({file:String(file), bytes:info.size});
        } catch {}
      }
      if (found.some(f => f.file.toLowerCase().endsWith('.mp4') && f.bytes > 10000)) break;
    } catch {}
    await page.waitForTimeout(1000);
  }
  console.log('Output files:', JSON.stringify(found));
  if (!found.some(f => f.file.toLowerCase().endsWith('.mp4') && f.bytes > 10000)) {
    console.log('Settings pane at failure:', (await page.locator('#settings-pane').innerText()).slice(0,5000));
    throw new Error('No non-empty MP4 found after render. Inspect browser console and output file inventory.');
  }
  console.log('Render smoke test succeeded.');
} catch (error) {
  if (page) {
    console.error('Browser page URL:', page.url());
    console.error('Browser page title:', await page.title().catch(() => 'unavailable'));
  }
  throw error;
} finally {
  await browser.close();
}
