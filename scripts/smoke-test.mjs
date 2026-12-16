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

async function goSection(page, sectionId) {
  await page.locator(`.worksheet-nav-item[data-section="${sectionId}"]`).click();
  await page.waitForSelector('.worksheet-section-card');
  await page.waitForTimeout(120);
}

function section(page) {
  return page.locator('.worksheet-section-card');
}

async function fill(page, label, value) {
  const field = section(page).getByLabel(label).first();
  await field.waitFor({ state: 'visible' });
  await field.fill(value);
}

async function expectGenerationToFinish(page) {
  await page.waitForSelector('.stream-banner', { state: 'attached', timeout: 5000 });
  await page.waitForSelector('.stream-banner', { state: 'detached', timeout: 15000 });
  await page.waitForTimeout(350);
}

try {
  /* ---------------- Desktop: six-grid worksheet -> workspace ---------------- */
  const desktop = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
    acceptDownloads: false,
  });
  const page = await freshPage(desktop, 'desktop');
  await page.evaluate(() => window.localStorage.clear());
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${screenshotDir}/six-01-home.png`, fullPage: false });

  await page.getByRole('link', { name: /打开六格工作纸/ }).click();
  await page.waitForURL(/\/create$/);
  await page.waitForTimeout(350);
  await page.screenshot({ path: `${screenshotDir}/six-02-create-start.png`, fullPage: true });

  await page.getByRole('button', { name: /打开空白工作纸/ }).click();
  await page.waitForURL(/\/setup$/);
  await page.waitForSelector('.worksheet-layout');
  await page.waitForTimeout(350);
  await page.screenshot({ path: `${screenshotDir}/six-03-worksheet-empty.png`, fullPage: false });

  assert.equal(await page.locator('.worksheet-nav-item').count(), 10, '工作纸应包含 10 个区块');
  assert.match(await page.locator('.worksheet-ai').innerText(), /我不会给你 A\/B\/C 选项/);
  assert.match(await page.locator('.worksheet-heading-progress strong').innerText(), /0 \/ 19/);

  await page.getByRole('button', { name: /确认拆解，进入创作/ }).click();
  await page.waitForSelector('[role="dialog"]');
  assert.match(await page.locator('[role="dialog"]').innerText(), /先把核心问题写完整/);
  assert.match(await page.locator('[role="dialog"]').innerText(), /核心问题/);
  await page.getByRole('button', { name: '继续填写' }).click();
  notes.push('骨架校验：必答项未填时不能确认，并列出所缺内容');

  /* card */
  await fill(page, /作品名称/, '灯塔以北');
  await fill(page, /题材.*类型/, '悬疑 / 奇幻');
  await fill(page, /整体气质/, '克制、潮湿、带着一点旧故事的回声');
  await page.getByRole('button', { name: /检查这一格/ }).click();
  await page.waitForSelector('.worksheet-ai-feedback', { timeout: 5000 });
  assert.match(
    await page.locator('.worksheet-ai-feedback').innerText(),
    /核心内容已经写齐/,
    'AI 检查应识别已写齐的核心内容',
  );
  assert.match(
    await page.locator('.worksheet-ai-feedback').innerText(),
    /接下来可以问自己/,
    'AI 应继续追问，而不是给出选项',
  );
  notes.push('AI 检查：已填内容判定为齐，并继续追问下一层问题');

  /* time */
  await goSection(page, 'time');
  await fill(page, /故事发生在什么时间/, '回潮后的第七天，离下一次满月还有七天');
  await fill(page, /故事跨度/, '七天');

  /* place */
  await goSection(page, 'place');
  await fill(page, /世界 \/ 大环境/, '一座每逢满月就会带走名字的海边小镇');
  await fill(page, /主要场景/, '旧邮局、灯塔、涨潮时的码头');

  /* characters */
  await goSection(page, 'characters');
  await page.getByRole('button', { name: '添加人物', exact: true }).click();
  const characterCard = page.locator('.character-edit-card').first();
  await characterCard.getByLabel(/姓名/).fill('林见夏');
  await characterCard.getByLabel(/角色定位/).fill('主角');
  await characterCard.getByLabel(/想要什么/).fill('找回母亲被抹去的名字');
  await characterCard.getByLabel(/真正需要什么/).fill('学会让别人替自己分担');
  await characterCard.getByLabel(/底线/).fill('绝不拿母亲的名字做交易');

  /* cause */
  await goSection(page, 'cause');
  await fill(page, /触发事件/, '她修好一张写着“岚”的无声唱片，里面传出母亲的留言。');
  await fill(page, /不行动的代价/, '母亲的名字会在下一次回潮时彻底消失。');

  /* process */
  await goSection(page, 'process');
  await page.getByRole('button', { name: /添加一个推进节拍/ }).click();
  await page.getByRole('button', { name: /添加一个推进节拍/ }).click();
  const beats = page.locator('.beat-edit-card');
  await beats.nth(0).getByLabel(/节拍标题/).fill('潮水退走的第七天');
  await beats.nth(0).getByLabel(/发生了什么/).fill('林见夏修好唱片，听见母亲关于名字的留言。');
  await beats.nth(1).getByLabel(/节拍标题/).fill('灯塔熄灭的三分钟');
  await beats.nth(1).getByLabel(/发生了什么/).fill('她带着唱片找到守塔人，得知回潮带走的不是记忆，而是名字。');

  /* result */
  await goSection(page, 'result');
  await fill(page, /最终选择/, '林见夏选择记住母亲，也承担被回潮记住的代价。');

  /* theme */
  await goSection(page, 'theme');
  await fill(page, /核心问题/, '当所有人都在遗忘，谁有资格替一个人保留名字？');

  /* narrative */
  await goSection(page, 'narrative');
  await fill(page, /叙事视角/, '第三人称限知，贴近林见夏');

  /* language */
  await goSection(page, 'language');
  await fill(page, /用词偏好/, '克制、潮湿、略带文学性');

  assert.match(await page.locator('.worksheet-heading-progress strong').innerText(), /19 \/ 19/);
  assert.equal(
    await page.locator('.worksheet-nav-item[data-section="process"] .worksheet-nav-status.complete').count(),
    1,
  );
  notes.push('六格填写：19 个必答项完成后，进度显示 19 / 19');

  await page.getByRole('button', { name: /整理成故事纲要/ }).first().click();
  await page.waitForSelector('[role="dialog"]');
  const summaryDialog = page.getByRole('dialog');
  assert.match(await summaryDialog.innerText(), /故事纲要/);
  assert.match(await summaryDialog.innerText(), /灯塔以北/);
  assert.match(await summaryDialog.innerText(), /潮水退走的第七天/);
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${screenshotDir}/six-04-summary.png`, fullPage: false });
  await summaryDialog.getByRole('button', { name: /确认拆解，进入创作/ }).click();
  await page.waitForURL(/\/write$/);
  await page.waitForSelector('.editor-panel');
  assert.equal(await page.locator('#chapter-title').inputValue(), '潮水退走的第七天');
  assert.match(await page.locator('.workspace-title').innerText(), /灯塔以北/);
  assert.match(await page.locator('.assistant-scroll').innerText(), /故事骨架已确认/);
  notes.push('确认拆解：生成并展示故事纲要，确认后进入工作台');

  await page.locator('.editor-actions').getByRole('button', { name: /AI 生成第一章/ }).click();
  await expectGenerationToFinish(page);
  const firstContent = await page.locator('#chapter-content').inputValue();
  notes.push(`第一章生成字数：${firstContent.length}`);
  assert.ok(firstContent.length > 180, `第一章应生成正文，实际 ${firstContent.length} 字`);
  assert.ok((await page.locator('.chapter-memory-card p').innerText()).length > 40);
  await page.waitForTimeout(250);
  await page.screenshot({ path: `${screenshotDir}/six-05-workspace-first.png`, fullPage: false });

  /* edit from workspace via full worksheet */
  await page.locator('.material-link').filter({ hasText: '人物' }).first().click();
  await page.waitForURL(/\/setup$/);
  await page.waitForSelector('.worksheet-section-card');
  assert.equal(
    await page.locator('.worksheet-nav-item.active').getAttribute('data-section'),
    'characters',
  );
  await page.locator('.character-edit-card').first().getByLabel(/姓名/).fill('陆青');
  assert.match(await page.locator('.worksheet-confirmed-banner').innerText(), /已经确认的故事骨架/);
  await page.locator('.worksheet-final-actions').getByRole('button', { name: /返回创作工作台/ }).click();
  await page.waitForURL(/\/write$/);
  await page.waitForSelector('.editor-panel');
  assert.match(await page.locator('.story-sidebar').innerText(), /陆青/);

  await page.locator('.chapters-section').getByRole('button', { name: /^新建$/ }).click();
  await page.waitForFunction(
    () => document.querySelectorAll('.chapter-nav-item').length === 2,
    null,
    { timeout: 5000 },
  );
  assert.match(await page.locator('.editor-actions').innerText(), /AI 生成/);
  await page.locator('.editor-actions').getByRole('button', { name: /AI 生成/ }).click();
  await expectGenerationToFinish(page);
  const secondContent = await page.locator('#chapter-content').inputValue();
  notes.push(`第二章生成字数：${secondContent.length}`);
  assert.ok(secondContent.length > 180, `第二章应生成正文，实际 ${secondContent.length} 字`);
  assert.ok(secondContent.includes('陆青'), '后续章节应读取修改后的人物设定');
  assert.match(await page.locator('.assistant-scroll').innerText(), /前 1 章的摘要/);
  notes.push('工作台与六格同步：改人物后，第二章使用更新后的设定并引用前文摘要');

  await page.waitForTimeout(500);
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForSelector('#chapter-content');
  assert.equal(await page.locator('#chapter-content').inputValue(), secondContent);
  assert.equal(await page.locator('.chapter-nav-item').count(), 2);
  assert.match(await page.locator('.story-sidebar').innerText(), /陆青/);
  notes.push('本地持久化：刷新后正文、章节、人物设定仍然保留');

  await page.locator('.editor-actions').getByRole('button', { name: '改写', exact: true }).click();
  await page.waitForSelector('#rewrite-instruction');
  await page.locator('#rewrite-instruction').fill('压缩到一半，语气更克制');
  await page.getByRole('button', { name: /生成改写预览/ }).click();
  await page.waitForSelector('.rewrite-pane-preview .rewrite-content', { timeout: 6000 });
  await page.getByRole('button', { name: /应用改写/ }).click();
  await page.waitForSelector('.rewrite-modal', { state: 'detached', timeout: 5000 });
  await page.locator('.editor-actions').getByRole('button', { name: /查看历史版本/ }).click();
  await page.waitForSelector('.history-modal');
  await page.waitForTimeout(300);
  assert.match(await page.locator('.history-list').innerText(), /改写前/);
  await page.screenshot({ path: `${screenshotDir}/six-06-history.png`, fullPage: false });
  await page.getByRole('button', { name: '返回编辑' }).click();
  notes.push('版本保护：改写预览、应用与历史版本回退仍然可用');

  await page.locator('.workspace-header').getByRole('link', { name: /作品/ }).click();
  await page.waitForURL(/\/works$/);
  await page.waitForSelector('.project-card');
  assert.match(await page.locator('.project-grid').innerText(), /灯塔以北/);
  await page.waitForTimeout(250);
  await page.screenshot({ path: `${screenshotDir}/six-07-works.png`, fullPage: true });
  await desktop.close();

  /* ---------------- Desktop: sample project ---------------- */
  const sampleContext = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
  const samplePage = await freshPage(sampleContext, 'sample');
  await samplePage.evaluate(() => window.localStorage.clear());
  await samplePage.reload({ waitUntil: 'networkidle' });
  await samplePage.getByRole('button', { name: /看看示例拆解/ }).click();
  await samplePage.waitForURL(/\/write$/);
  await samplePage.waitForSelector('.editor-panel');
  assert.match(await samplePage.locator('.sidebar-head').innerText(), /潮汐失语者/);
  assert.equal(await samplePage.locator('.material-link').count(), 6);
  await samplePage.locator('.material-link').filter({ hasText: '时间' }).click();
  await samplePage.waitForURL(/\/setup$/);
  await samplePage.waitForSelector('.worksheet-section-card');
  assert.equal(
    await samplePage.locator('.worksheet-nav-item.active').getAttribute('data-section'),
    'time',
  );
  assert.match(
    await section(samplePage).getByLabel(/故事发生在什么时间/).inputValue(),
    /架空近未来/,
  );
  await samplePage.waitForTimeout(300);
  await samplePage.screenshot({ path: `${screenshotDir}/six-08-sample-setup.png`, fullPage: false });
  notes.push('示例作品：已迁移为新六格数据，可在工作台与工作纸之间跳转');
  await sampleContext.close();

  /* ---------------- Mobile layout ---------------- */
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
  assert.ok(homeOverflow <= 1, `移动端首页不应横向溢出，实际 ${homeOverflow}px`);
  await mobilePage.waitForTimeout(300);
  await mobilePage.screenshot({ path: `${screenshotDir}/six-09-home-mobile.png`, fullPage: true });

  await mobilePage.getByRole('link', { name: /打开六格工作纸/ }).click();
  await mobilePage.waitForURL(/\/create$/);
  const createOverflow = await mobilePage.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  assert.ok(createOverflow <= 1, `移动端创建页不应横向溢出，实际 ${createOverflow}px`);
  await mobilePage.waitForTimeout(300);
  await mobilePage.screenshot({ path: `${screenshotDir}/six-10-start-mobile.png`, fullPage: true });

  await mobilePage.getByRole('button', { name: /打开空白工作纸/ }).click();
  await mobilePage.waitForURL(/\/setup$/);
  await mobilePage.waitForSelector('.worksheet-layout');
  const setupOverflow = await mobilePage.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  assert.ok(setupOverflow <= 1, `移动端工作纸不应横向溢出，实际 ${setupOverflow}px`);
  await mobilePage.waitForTimeout(300);
  await mobilePage.screenshot({ path: `${screenshotDir}/six-11-worksheet-mobile.png`, fullPage: true });
  await goSection(mobilePage, 'cause');
  assert.ok(await mobilePage.locator('.worksheet-nav-item.active').isVisible());
  notes.push('移动端：首页、创建页与六格工作纸无横向溢出，区块可切换');
  await mobile.close();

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
