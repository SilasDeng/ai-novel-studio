import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright-core';

const BASE_URL = process.env.XUYA_URL || 'http://127.0.0.1:4173/';
const CHROME_PATH =
  process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';

await mkdir('docs', { recursive: true });
const browser = await chromium.launch({ executablePath: CHROME_PATH, headless: true });

try {
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
  const page = await context.newPage();
  await page.goto(BASE_URL, { waitUntil: 'networkidle' });
  await page.evaluate(() => window.localStorage.clear());
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForTimeout(500);
  await page.screenshot({ path: 'docs/preview-home.png' });

  await page.getByRole('button', { name: /看看示例拆解/ }).click();
  await page.waitForURL(/\/write$/);
  await page.waitForTimeout(3800);
  await page.screenshot({ path: 'docs/preview-workspace.png' });

  await page.locator('.material-link').filter({ hasText: '时间' }).click();
  await page.waitForURL(/\/setup$/);
  await page.waitForSelector('.worksheet-section-card');
  await page.waitForTimeout(400);
  await page.screenshot({ path: 'docs/preview-worksheet.png' });

  await context.close();
  console.log('Captured docs/preview-home.png, docs/preview-workspace.png, docs/preview-worksheet.png');
} finally {
  await browser.close();
}
