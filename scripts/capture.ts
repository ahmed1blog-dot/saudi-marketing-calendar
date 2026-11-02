// Screenshots, demo GIF, og-image and social preview. Needs `npx vite preview --port 4174` running.
// Run: node scripts/capture.ts
import { chromium, type Page } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import { mkdirSync, readdirSync, renameSync, rmSync } from 'node:fs';

const BASE = process.env.CAPTURE_URL ?? 'http://localhost:4174';
const URL = `${BASE}/?today=2026-11-02`;
const pause = (p: Page, ms = 800) => p.waitForTimeout(ms);

mkdirSync('docs/screenshots', { recursive: true });
const browser = await chromium.launch();

async function shot(name: string, opts: { width: number; height: number; dark?: boolean; en?: boolean; card?: boolean; full?: boolean; scale?: number }) {
  const ctx = await browser.newContext({ viewport: { width: opts.width, height: opts.height }, deviceScaleFactor: opts.scale ?? 2, colorScheme: opts.dark ? 'dark' : 'light', locale: 'ar-SA' });
  const page = await ctx.newPage();
  await page.goto(URL);
  if (opts.en) await page.getByRole('button', { name: 'Switch to English' }).click();
  await page.locator('.next').waitFor();
  if (opts.card) {
    await page.locator('.next .btn-primary').click();
    await pause(page, 400);
  }
  await page.screenshot({ path: `docs/screenshots/${name}.png`, fullPage: opts.full ?? false });
  await ctx.close();
}

await shot('desktop-ar', { width: 1280, height: 800 });
await shot('desktop-ar-dark', { width: 1280, height: 800, dark: true });
await shot('desktop-en', { width: 1280, height: 800, en: true });
await shot('card-ar', { width: 1280, height: 800, card: true });
await shot('mobile-ar', { width: 390, height: 844, scale: 3 });

// ── og-image (1200×630) and GitHub social preview (1280×640) ──
async function poster(path: string, width: number, height: number) {
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  await page.goto(`${BASE}/robots.txt`); // same origin, so /fonts resolve
  await page.setContent(`<!doctype html><html lang="ar" dir="rtl"><head><style>
    @font-face{font-family:T;font-weight:800;src:url(${BASE}/fonts/tj-800-arabic.woff2)}
    @font-face{font-family:T;font-weight:400;src:url(${BASE}/fonts/tj-400-arabic.woff2)}
    @font-face{font-family:T;font-weight:800;src:url(${BASE}/fonts/tj-800-latin.woff2);unicode-range:U+0000-00FF}
    body{margin:0;width:${width}px;height:${height}px;background:#0f172a;color:#e9f0fa;font-family:T,sans-serif;display:grid;grid-template-columns:1.25fr 1fr;align-items:center;gap:40px;padding:0 72px;box-sizing:border-box;overflow:hidden}
    h1{font-size:76px;line-height:1.15;margin:0;font-weight:800}
    p{font-size:30px;color:#a3b3c9;margin:22px 0 0;line-height:1.5}
    .tag{display:inline-block;background:#0ea5e9;color:#0f172a;font-weight:800;font-size:24px;padding:8px 18px;border-radius:999px;margin-bottom:22px}
    .cal{background:#16223a;border:2px solid #25324b;border-radius:28px;padding:26px;display:grid;gap:14px}
    .row{display:flex;align-items:center;gap:14px;font-size:27px;font-weight:800}
    .row span{color:#a3b3c9;font-weight:400;font-size:22px;margin-inline-start:auto;direction:ltr}
    .d{width:16px;height:16px;border-radius:50%}
    .u{font-size:19px;color:#38bdf8;font-weight:800;direction:ltr;text-align:left;white-space:nowrap}
  </style></head><body>
    <div><div class="tag">هجري + ميلادي · ICS · JSON</div><h1>التقويم التسويقي السعودي</h1><p>كل مواسم التسويق في تقويمك بضغطة — مع تنبيه في بداية نافذة التحضير.</p></div>
    <div class="cal">
      <div class="row"><i class="d" style="background:#a78bfa"></i>بداية رمضان<span>8 Feb</span></div>
      <div class="row"><i class="d" style="background:#4ade80"></i>يوم التأسيس<span>22 Feb</span></div>
      <div class="row"><i class="d" style="background:#38bdf8"></i>العودة للمدارس<span>22 Aug</span></div>
      <div class="row"><i class="d" style="background:#4ade80"></i>اليوم الوطني<span>23 Sep</span></div>
      <div class="row"><i class="d" style="background:#fbbf24"></i>الجمعة البيضاء<span>26 Nov</span></div>
      <div class="u">ahmedqa.com/saudi-marketing-calendar</div>
    </div>
  </body></html>`);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path });
  await ctx.close();
}
await poster('public/og-image.png', 1200, 630);
await poster('docs/social-preview.png', 1280, 640);

// ── demo GIF: record, then ffmpeg → 800px, 15fps ──
rmSync('docs/.video', { recursive: true, force: true });
const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, recordVideo: { dir: 'docs/.video', size: { width: 1280, height: 800 } }, locale: 'ar-SA' });
const page = await ctx.newPage();
await page.goto(URL);
await page.locator('.next').waitFor();
await pause(page, 1500);
await page.locator('.next .btn-primary').click();
await pause(page, 1800);
await page.keyboard.press('Escape');
await pause(page);
await page.mouse.wheel(0, 520);
await pause(page, 1200);
await page.locator('[data-cat="religious"]').click();
await pause(page, 1200);
await page.getByRole('button', { name: /بداية رمضان/ }).first().click();
await pause(page, 1800);
await page.keyboard.press('Escape');
await page.locator('[data-key="upcoming"]').click();
await pause(page, 1500);
await page.locator('#subscribe').scrollIntoViewIfNeeded();
await pause(page, 2000);
await ctx.close();
const video = `docs/.video/${readdirSync('docs/.video')[0]}`;
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', video, '-vf', 'fps=15,scale=800:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=96[p];[b][p]paletteuse=dither=bayer:bayer_scale=5', 'docs/demo.gif']);
renameSync(video, 'docs/demo.webm');
rmSync('docs/.video', { recursive: true, force: true });
await browser.close();
console.log('✓ captures written to docs/ and public/og-image.png');
