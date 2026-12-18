import {chromium} from 'playwright';
import {access, readdir, stat} from 'node:fs/promises';
import path from 'node:path';

const baseURL = process.env.MOTION_CANVAS_URL ?? 'http://127.0.0.1:9000';
const outputDir = path.resolve('output');
const browser = await chromium.launch({headless: true, args: ['--no-sandbox']});
let page;
try {
  const context = await browser.newContext({viewport: {width: 1440, height: 1000}});
  page = await context.newPage();
  page.setDefaultTimeout(120000);
  await page.goto(baseURL, {waitUntil: 'domcontentloaded'});
  await page.locator('#settings-pane').waitFor({state: 'attached', timeout: 120000});

  // Inspect the current video settings; resolution is adjusted after confirming the UI metadata shape.
  console.log('Video settings panel:', (await page.locator('#settings-pane').innerText()).slice(0, 4000));
  console.log('Numeric controls:', await page.locator('#settings-pane input[type="number"]').evaluateAll(nodes => nodes.map(n => ({value:n.value, aria:n.getAttribute('aria-label'), title:n.title, name:n.name}))));

  // Select the FFmpeg exporter explicitly; Motion Canvas otherwise defaults to image sequences.
  const selects = page.locator('#settings-pane select');
  const selectCount = await selects.count();
  let ffmpegSelected = false;
  const selectInventory = [];
  for (let i = 0; i < selectCount; i++) {
    const select = selects.nth(i);
    const options = await select.locator('option').allTextContents();
    selectInventory.push(options);
    const ffmpegOption = options.find(option => /ffmpeg|video/i.test(option));
    if (ffmpegOption) {
      await select.selectOption({label: ffmpegOption});
      ffmpegSelected = true;
      break;
    }
  }
  console.log('Exporter selector inventory:', JSON.stringify(selectInventory));
  if (!ffmpegSelected) {
    const paneText = await page.locator('#settings-pane').innerText().catch(() => '');
    throw new Error('FFmpeg exporter option was not exposed in Video Settings. Pane: ' + paneText.slice(0, 3000));
  }

  await page.locator('#render').waitFor({state: 'visible', timeout: 120000});
  await page.locator('#render').click();
  await page.waitForFunction(() => {
    const button = document.querySelector('#render');
    return button && button.getAttribute('data-rendering') === 'true';
  }, {timeout: 30000});
  await page.waitForFunction(() => {
    const button = document.querySelector('#render');
    return button && button.getAttribute('data-rendering') !== 'true';
  }, {timeout: 240000});
  await page.waitForTimeout(1500);
  await access(outputDir);
  const files = await readdir(outputDir, {recursive: true});
  const mp4s = [];
  for (const file of files) {
    if (String(file).toLowerCase().endsWith('.mp4')) {
      const full = path.join(outputDir, String(file));
      const info = await stat(full);
      if (info.size > 10000) mp4s.push({file: String(file), bytes: info.size});
    }
  }
  if (mp4s.length === 0) {
    throw new Error('FFmpeg render completed but no non-empty MP4 was found in output/.');
  }
  console.log(JSON.stringify({status: 'success', mp4s}, null, 2));
} catch (error) {
  if (page) {
    console.error('Browser page URL:', page.url());
    console.error('Browser page title:', await page.title().catch(() => 'unavailable'));
  }
  throw error;
} finally {
  await browser.close();
}
