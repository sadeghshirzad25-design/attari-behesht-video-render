import { chromium } from 'playwright';
import fs from 'node:fs/promises';
import path from 'node:path';

const outDir = path.resolve('public', 'persian');
await fs.mkdir(outDir, {recursive: true});
const browser = await chromium.launch({headless: true});
const page = await browser.newPage({viewport: {width: 1080, height: 420}, deviceScaleFactor: 1});

const assets = [
  ['title-01', 'هوا؛ نخستین رکن سلامتی', 58, 170],
  ['title-02', 'هوا را تازه نگه داریم', 58, 170],
  ['title-03', 'از هوای پاک سهمی بسازیم', 54, 170],
  ['copy-01', 'کیفیت هوایی که هر روز تنفس می‌کنیم،<br>بخشی از سبک زندگی ماست.', 34, 230],
  ['copy-02', 'تهویهٔ منظم فضا، دوری از دود و آلودگی،<br>و پرهیز از سوزاندن مواد خوشبوکننده<br>در فضای بسته.', 32, 250],
  ['copy-03', 'در زمان مناسب پنجره‌ها را باز کنیم؛<br>فعالیت بیرون را با کیفیت هوای منطقه<br>هماهنگ کنیم و از دود فاصله بگیریم.', 31, 250],
  ['copy-04', 'در نگاه طب ایرانی، هوا از ارکان مهم تندرستی است؛<br>امروز هم کیفیت هوای محیط، موضوعی جدی<br>برای مراقبت روزانه است.', 29, 250],
  ['tag-01', 'سه عادت ساده برای هوای بهتر', 32, 100],
  ['tag-02', 'پیشگیری راحت‌تر از درمان است', 32, 100],
];

for (const [name, html, fontSize, height] of assets) {
  await page.setContent(`<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8"><style>
    @font-face { font-family: NotoNaskh; src: local('Noto Naskh Arabic'); }
    * { box-sizing: border-box; }
    html, body { margin:0; padding:0; background:transparent; }
    #card { width:900px; height:${height}px; display:flex; align-items:center; justify-content:center;
      padding:8px 24px; color:#FFF9ED; font-family:'Noto Naskh','Noto Sans Arabic',sans-serif;
      font-size:${fontSize}px; font-weight:700; line-height:1.55; text-align:center;
      direction:rtl; unicode-bidi:plaintext; overflow:hidden; }
    .inner { width:100%; direction:rtl; unicode-bidi:plaintext; text-align:center; }
  </style></head><body><div id="card"><div class="inner">${html}</div></div></body></html>`);
  await page.evaluate(() => document.fonts.ready);
  await page.locator('#card').screenshot({path: path.join(outDir, name + '.png'), omitBackground: true});
}
await browser.close();
console.log(`Rendered ${assets.length} Persian RTL text plates into ${outDir}`);
