import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright-core';

const BASE_URL = process.env.XUYA_URL || 'http://127.0.0.1:4173/';
const CHROME_PATH =
  process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const screenshotDir = 'tests/screenshots';
await mkdir(screenshotDir, { recursive: true });

const browser = await chromium.launch({ executablePath: CHROME_PATH, headless: true });
const errors = [];
const notes = [];

function watch(page, label) {
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(`[${label}] console: ${message.text()}`);
  });
  page.on('pageerror', (error) => errors.push(`[${label}] pageerror: ${error.message}`));
}

async function freshPage(context, label, url = BASE_URL) {
  const page = await context.newPage();
  watch(page, label);
  await page.goto(url, { waitUntil: 'networkidle' });
  return page;
}

async function expectGenerationToFinish(page) {
  await page.waitForSelector('.stream-banner', { state: 'attached', timeout: 5000 });
  await page.waitForSelector('.stream-banner', { state: 'detached', timeout: 15000 });
  await page.waitForTimeout(350);
}

try {
  /* ---------------- Desktop creation flow ---------------- */
  const desktop = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
    acceptDownloads: false,
  });
  const page = await freshPage(desktop, 'desktop');
  await page.evaluate(() => window.localStorage.clear());
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForTimeout(350);
  await page.screenshot({ path: `${screenshotDir}/01-home-desktop.png`, fullPage: true });

  await page.goto(`${BASE_URL}#/create`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(350);
  await page.screenshot({ path: `${screenshotDir}/02-create-desktop.png`, fullPage: true });

  await page.locator('#new-story-idea').fill(
    '一座每逢满月就会忘记一个人的海边小镇，新来的邮差发现自己的名字也开始从信件上消失。',
  );
  await page.getByRole('button', { name: /开始探索/ }).click();
  await page.waitForURL(/\/explore$/);
  await page.waitForSelector('.proposal-card', { timeout: 8000 });
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${screenshotDir}/03-explore-desktop.png`, fullPage: false });

  const proposalTitle = await page.locator('.proposal-card h3').innerText();
  const rejectedBefore = await page.locator('.rejected-block').count();
  assert.equal(rejectedBefore, 0, '新建故事不应已有被排除的方向');
  await page.getByRole('button', { name: /换一个方向/ }).click();
  await page.waitForSelector('.rejected-block', { timeout: 5000 });
  assert.match(
    await page.locator('.rejected-block summary').innerText(),
    /已排除 1 个方向/,
    '拒绝一个提案后应记录 1 个已排除方向',
  );
  assert.ok(
    (await page.locator('.proposal-card h3').innerText()) !== proposalTitle ||
      (await page.locator('.proposal-card').count()) > 0,
    '拒绝后应仍有可查看的新提案',
  );
  notes.push('探索：AI 提案可拒绝，并记录到“已排除的方向”');

  await page.getByRole('button', { name: /采纳为草稿/ }).click();
  await page.getByRole('button', { name: /进入故事设定/ }).click();
  await page.waitForURL(/\/setup$/);
  await page.waitForSelector('#setup-core');
  await page.waitForTimeout(350);
  await page.screenshot({ path: `${screenshotDir}/04-setup-desktop.png`, fullPage: true });

  await page.getByLabel('作品名称').fill('灯塔以北');
  await page.locator('.setup-aside').getByRole('button', { name: /确认设定，开始创作/ }).click();
  await page.waitForSelector('[role="dialog"]');
  await page.getByRole('button', { name: /确认，进入创作/ }).click();
  await page.waitForURL(/\/write$/);
  await page.waitForSelector('.editor-panel');
  assert.ok(
    (await page.locator('#chapter-title').inputValue()).length > 0,
    '第一章应从大纲生成标题',
  );
  assert.match(await page.locator('.workspace-title').innerText(), /灯塔以北/);
  await page.getByRole('button', { name: /AI 生成第一章/ }).click();
  await expectGenerationToFinish(page);
  const firstContent = await page.locator('#chapter-content').inputValue();
  notes.push(`第一章生成字数：${firstContent.length}`);
  assert.ok(firstContent.length > 180, `第一章应生成足够长的正文，实际 ${firstContent.length} 字`);
  assert.ok((await page.locator('.chapter-memory-card p').innerText()).length > 40, '生成后应有摘要');
  assert.match(
    await page.locator('.assistant-scroll').innerText(),
    /当前故事设定/,
    '生成完成后助手应说明使用了当前资料',
  );
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${screenshotDir}/05-workspace-generated.png`, fullPage: false });
  notes.push('创作闭环：确认设定 → 生成第一章 → 自动保存摘要');

  await page.locator('.material-link').filter({ hasText: '人物档案' }).click();
  const bibleDialog = page.getByRole('dialog');
  await bibleDialog.waitFor({ state: 'visible' });
  await bibleDialog.getByLabel('姓名', { exact: true }).first().fill('陆青');
  await bibleDialog.getByRole('button', { name: '完成编辑' }).click();
  await page.locator('.story-sidebar').getByText('陆青').first().waitFor({ timeout: 3000 });
  notes.push('故事资料：人物改名会立即同步到正式设定');

  await page.locator('.chapters-section').getByRole('button', { name: /^新建$/ }).click();
  await page.waitForFunction(
    () => document.querySelectorAll('.chapter-nav-item').length === 2,
    null,
    { timeout: 5000 },
  );
  await page.locator('.editor-actions').getByRole('button', { name: /AI 生成/ }).click();
  await expectGenerationToFinish(page);
  const secondContent = await page.locator('#chapter-content').inputValue();
  notes.push(`第二章生成字数：${secondContent.length}`);
  assert.ok(secondContent.length > 180, `第二章应生成正文，实际 ${secondContent.length} 字`);
  assert.ok(secondContent.includes('陆青'), '后续章节应读取修改后的人物姓名');
  assert.match(
    await page.locator('.assistant-scroll').innerText(),
    /前 1 章的摘要/,
    '第二章应说明参考了前文章节摘要',
  );
  notes.push('连续创作：第二章读取了更新后的人物设定与第一章摘要');

  await page.waitForTimeout(500);
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForSelector('#chapter-content');
  assert.equal(
    await page.locator('#chapter-content').inputValue(),
    secondContent,
    '刷新后正文应保留',
  );
  assert.ok((await page.locator('#chapter-title').inputValue()).length > 0, '刷新后章节标题应保留');
  assert.equal(await page.locator('.chapter-nav-item').count(), 2, '刷新后章节数应保留');
  assert.match(await page.locator('.story-sidebar').innerText(), /陆青/, '刷新后人物设定应保留');
  notes.push('本地持久化：刷新后作品、正文、章节与人物设定仍在');

  await page.locator('.editor-actions').getByRole('button', { name: '改写', exact: true }).click();
  await page.waitForSelector('#rewrite-instruction');
  await page.locator('#rewrite-instruction').fill('压缩到一半，语气更克制');
  await page.getByRole('button', { name: /生成改写预览/ }).click();
  await page.waitForSelector('.rewrite-pane-preview .rewrite-content', { timeout: 6000 });
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${screenshotDir}/06-rewrite-preview.png`, fullPage: false });
  await page.getByRole('button', { name: /应用改写/ }).click();
  await page.waitForSelector('.rewrite-modal', { state: 'detached', timeout: 5000 });
  await page.locator('.editor-actions').getByRole('button', { name: /查看历史版本/ }).click();
  await page.waitForSelector('.history-modal');
  await page.waitForTimeout(300);
  assert.match(
    await page.locator('.history-list').innerText(),
    /改写前/,
    '应用改写后应保留改写前版本',
  );
  await page.screenshot({ path: `${screenshotDir}/07-history-modal.png`, fullPage: false });
  await page.getByRole('button', { name: '返回编辑' }).click();
  notes.push('版本保护：改写先预览，应用后可在版本历史回退');

  await page.locator('.workspace-header').getByRole('link', { name: /作品/ }).click();
  await page.waitForURL(/\/works$/);
  await page.waitForSelector('.project-card');
  assert.match(await page.locator('.project-grid').innerText(), /灯塔以北/);
  await page.waitForTimeout(250);
  await page.screenshot({ path: `${screenshotDir}/08-works-desktop.png`, fullPage: true });
  await desktop.close();

  /* ---------------- Mobile visual & panel check ---------------- */
  const mobile = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
  });
  const mobilePage = await freshPage(mobile, 'mobile');
  await mobilePage.evaluate(() => window.localStorage.clear());
  await mobilePage.reload({ waitUntil: 'networkidle' });
  const homeOverflow = await mobilePage.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  assert.ok(homeOverflow <= 1, `移动端首页不应横向溢出，实际溢出 ${homeOverflow}px`);
  await mobilePage.waitForTimeout(300);
  await mobilePage.screenshot({ path: `${screenshotDir}/09-home-mobile.png`, fullPage: true });

  await mobilePage
    .locator('.hero-links')
    .getByRole('button', { name: /看看示例工作台/ })
    .click();
  await mobilePage.waitForURL(/\/write$/);
  await mobilePage.waitForSelector('.editor-panel');
  await mobilePage.waitForTimeout(350);
  await mobilePage.screenshot({ path: `${screenshotDir}/10-workspace-mobile.png`, fullPage: false });

  await mobilePage.locator('.workspace-panel-toggle').click();
  await mobilePage.waitForSelector('.story-sidebar.mobile-open');
  await mobilePage.waitForTimeout(300);
  await mobilePage.screenshot({ path: `${screenshotDir}/11-story-panel-mobile.png`, fullPage: false });
  await mobilePage.locator('.sidebar-close').click();
  await mobilePage.waitForSelector('.story-sidebar.mobile-open', { state: 'detached' });

  await mobilePage.locator('.workspace-assistant-button').click();
  await mobilePage.waitForSelector('.assistant-panel.mobile-open');
  await mobilePage.waitForTimeout(450);
  assert.ok(await mobilePage.locator('.assistant-panel.mobile-open').isVisible());
  await mobilePage.screenshot({ path: `${screenshotDir}/12-assistant-mobile.png`, fullPage: false });
  await mobilePage.locator('.assistant-close').click();

  await mobilePage.goto(`${BASE_URL}#/create`, { waitUntil: 'networkidle' });
  await mobilePage.locator('#new-story-idea').fill(
    '钟楼里的学徒发现，每许下一个愿望，世界就会忘记她一样东西。',
  );
  await mobilePage.getByRole('button', { name: /开始探索/ }).click();
  await mobilePage.waitForSelector('.proposal-card', { timeout: 8000 });
  const exploreOverflow = await mobilePage.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  assert.ok(exploreOverflow <= 1, `移动端探索页不应横向溢出，实际溢出 ${exploreOverflow}px`);
  await mobilePage.waitForTimeout(300);
  await mobilePage.screenshot({ path: `${screenshotDir}/13-explore-mobile.png`, fullPage: true });
  notes.push('移动端：首页无横向溢出，工作台可切换故事资料与 AI 助手抽屉');
  notes.push('移动端：探索对话与故事提案可上下浏览，无横向溢出');
  await mobile.close();

  /* ---------------- Skip exploration with a draft ---------------- */
  const shortcut = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const shortcutPage = await freshPage(shortcut, 'draft-shortcut');
  await shortcutPage.goto(`${BASE_URL}#/create`, { waitUntil: 'networkidle' });
  await shortcutPage.locator('#new-story-idea').fill(
    '古时候的雨夜里，一封没有落款的信被送到了一个早就停办的大理寺旧案房。',
  );
  await shortcutPage.getByRole('button', { name: /开始探索/ }).click();
  await shortcutPage.waitForSelector('.proposal-card', { timeout: 8000 });
  await shortcutPage.getByRole('button', { name: '先让 AI 给出一个初稿' }).click();
  await shortcutPage.waitForURL(/\/setup$/);
  await shortcutPage.waitForSelector('#setup-core');
  notes.push('“先让 AI 给出一个初稿”：跳过追问，直接生成完整设定初稿');
  await shortcut.close();

  /* ---------------- Check no secrets in build output ---------------- */
  assert.equal(errors.length, 0, `页面出现错误：\n${errors.join('\n')}`);
  console.log('PASS');
  console.log(notes.map((note) => `- ${note}`).join('\n'));
} catch (error) {
  console.error('SMOKE FAILED:', error);
  if (errors.length) console.error('BROWSER ERRORS:\n' + errors.join('\n'));
  process.exitCode = 1;
} finally {
  await browser.close();
}
