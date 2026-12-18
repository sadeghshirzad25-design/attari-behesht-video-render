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

  // Set the project export resolution to native 9:16 portrait before rendering.
  const portraitSet = await page.evaluate(() => {
    const labels = [...document.querySelectorAll('*')].filter(el =>
      el.children.length === 0 && el.textContent?.trim() === 'Resolution'
    );
    for (const label of labels) {
      let node = label;
      for (let depth = 0; depth < 8 && node; depth++, node = node.parentElement) {
        const inputs = [...node.querySelectorAll('input[type="number"]')];
        if (inputs.length >= 2) {
          const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
          setter.call(inputs[0], '1080');
          inputs[0].dispatchEvent(new Event('input', {bubbles: true}));
          inputs[0].dispatchEvent(new Event('change', {bubbles: true}));
          setter.call(inputs[1], '1920');
          inputs[1].dispatchEvent(new Event('input', {bubbles: true}));
          inputs[1].dispatchEvent(new Event('change', {bubbles: true}));
          return {found: true, values: inputs.slice(0, 2).map(input => input.value)};
        }
      }
    }
    return {found: false};
  });
  console.log('Portrait resolution setting:', JSON.stringify(portraitSet));
  if (!portraitSet.found || portraitSet.values[0] !== '1080' || portraitSet.values[1] !== '1920') {
    throw new Error('Could not set Motion Canvas export resolution to 1080x1920.');
  }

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
    return button && button.getAttribute('data-rendering') !== 'true';
  }, {timeout: 180000});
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
