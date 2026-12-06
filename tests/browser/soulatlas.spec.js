const { test, expect } = require('@playwright/test');
const fs = require('node:fs');

test('complete desktop report journey and interactive results', async ({ page }) => {
  const runtimeErrors = [];
  page.on('pageerror', error => runtimeErrors.push(error.message));
  page.on('console', message => {
    if (message.type() === 'error') runtimeErrors.push(message.text());
  });

  await page.addInitScript(() => Object.defineProperty(navigator, 'share', { configurable: true, value: undefined }));
  await page.goto('/');
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', 'https://soulatlas.onrender.com/static/social-preview.png');
  await expect(page.locator('#hero-title')).toContainText('Somewhere in the world');
  await page.getByRole('link', { name: 'The method', exact: true }).click();
  await expect(page).toHaveURL(/#how-it-works$/);
  await page.getByRole('link', { name: 'Explore', exact: true }).click();
  await expect(page).toHaveURL(/#pathways$/);
  await page.goto('/');
  await expect(page.locator('#earthControl')).toHaveAttribute('aria-pressed', 'false');
  await page.locator('#earthControl').click();
  await expect(page.locator('#earthControl')).toHaveAttribute('aria-pressed', 'true');
  await page.locator('#earthControl').click();
  await page.getByRole('button', { name: /Discover your soul home/i }).click();

  for (let step = 0; step < 19; step++) {
    await expect(page.locator('#question')).toBeVisible();
    const options = page.locator('#options button');
    if (step === 15) {
      await options.nth(0).click();
      await options.nth(1).click();
      await options.nth(3).click();
    } else {
      await options.nth(0).click();
    }
    await page.locator('#next').click();
  }

  await expect(page.getByRole('heading', { name: /A moment to review/i })).toBeVisible();
  await expect(page.locator('.review-item')).toHaveCount(19);
  await page.getByRole('button', { name: /Continue to your birth details/i }).click();
  await page.locator('#date').fill('1801-01-02');
  await page.locator('#time').fill('03:04');
  await page.locator('#place').fill('Example city');
  await page.locator('#tz').fill('UTC');
  await page.locator('#mode').selectOption('personalized');
  await page.getByRole('button', { name: /Calculate my map/i }).click();

  await expect(page.locator('#headline')).toContainText('Your soul home');
  await expect(page.locator('#top .leader-row')).toHaveCount(10);
  await expect(page.locator('#map')).toBeVisible();
  await expect(page.locator('#weights .weight').filter({ hasText: 'career' }).locator('span').last()).toHaveText('35.0%');
  await expect(page.locator('#weights .weight').filter({ hasText: 'love' }).locator('span').last()).toHaveText('25.0%');

  await page.locator('[data-planet="Sun"]').uncheck();
  await page.locator('[data-angle="AC"]').uncheck();
  await page.locator('[data-planet="Sun"]').check();
  await page.locator('[data-angle="AC"]').check();
  await page.locator('#citySearch').fill('Kobe');
  await page.locator('#citySearch').press('Enter');
  await expect(page.locator('#top .leader-row')).toHaveCount(1);
  await expect(page.locator('#mapSelection')).toContainText('Kobe');
  await page.locator('#clearSearch').click();
  await expect(page.locator('#top .leader-row')).toHaveCount(10);

  await page.locator('#top .compare-check').nth(0).check();
  await page.locator('#top .compare-check').nth(1).check();
  await page.locator('#compareButton').click();
  await expect(page.locator('#comparePanel')).toBeVisible();
  await expect(page.locator('#comparePanel .compare-city')).toHaveCount(2);

  await page.locator('#fullscreenMap').click();
  await expect.poll(() => page.locator('#mapContainer').evaluate(element => Boolean(document.fullscreenElement === element || element.classList.contains('map-fullscreen')))).toBe(true);
  await page.keyboard.press('Escape');

  const mapDownload = page.waitForEvent('download');
  await page.locator('#downloadMap').click();
  expect((await mapDownload).suggestedFilename()).toContain('.png');
  const reportDownload = page.waitForEvent('download');
  await page.locator('#downloadReport').click();
  expect((await reportDownload).suggestedFilename()).toContain('.json');
  await page.locator('#shareFormat').selectOption('story');
  const storyDownload = page.waitForEvent('download');
  await page.locator('#downloadShareCard').click();
  const story = await storyDownload;
  expect(story.suggestedFilename()).toContain('story.png');
  const storyPng = fs.readFileSync(await story.path());
  expect(storyPng.toString('ascii', 1, 4)).toBe('PNG');
  expect(storyPng.readUInt32BE(16)).toBe(1080);
  expect(storyPng.readUInt32BE(20)).toBe(1920);
  await page.locator('#shareFormat').selectOption('post');
  const postDownload = page.waitForEvent('download');
  await page.locator('#downloadShareCard').click();
  const post = await postDownload;
  expect(post.suggestedFilename()).toContain('post.png');
  const postPng = fs.readFileSync(await post.path());
  expect(postPng.toString('ascii', 1, 4)).toBe('PNG');
  expect(postPng.readUInt32BE(16)).toBe(1080);
  expect(postPng.readUInt32BE(20)).toBe(1080);
  await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.locator('#copyShareLink').click();
  await expect(page.locator('#shareStatus')).toContainText('copied');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('https://soulatlas.onrender.com');
  await page.locator('#shareFormat').selectOption('story');
  const shareDownload = page.waitForEvent('download');
  await page.locator('#shareHome').click();
  expect((await shareDownload).suggestedFilename()).toContain('story.png');
  await page.evaluate(() => {
    window.sharedPayload = null;
    Object.defineProperty(navigator, 'canShare', { configurable: true, value: data => Boolean(data.files?.length) });
    Object.defineProperty(navigator, 'share', { configurable: true, value: async payload => {
      window.sharedPayload = {
        title: payload.title,
        text: payload.text,
        url: payload.url,
        files: payload.files?.map(file => ({ name: file.name, type: file.type, size: file.size }))
      };
    } });
  });
  await page.locator('#shareHome').click();
  await expect(page.locator('#shareStatus')).toContainText('ready to share');
  const sharedPayload = await page.evaluate(() => window.sharedPayload);
  const sharedCity = await page.locator('#soul-home-title').textContent();
  const sharedCountry = await page.locator('#homeCountry').textContent();
  expect(await page.evaluate(() => countryFlag('Solomon Islands'))).toBe('🇸🇧');
  expect(sharedPayload.url).toBe('https://soulatlas.onrender.com');
  expect(sharedPayload.text).toBe(`I discovered my Soul Home using SoulAtlas! Mine is ${sharedCity}, ${sharedCountry}. 🌍✨\n\nWhere in the world do you belong?\n\nDiscover yours for free: https://soulatlas.onrender.com`);
  expect(sharedPayload.files).toHaveLength(1);
  expect(sharedPayload.files[0].type).toBe('image/png');
  expect(sharedPayload.text).not.toContain('1801');
  expect(sharedPayload.text).not.toContain('Example city');
  expect(runtimeErrors).toEqual([]);
  await page.setViewportSize({ width: 390, height: 844 });
  const resultDimensions = await page.evaluate(() => ({ viewport: window.innerWidth, document: document.documentElement.scrollWidth }));
  expect(resultDimensions.document).toBeLessThanOrEqual(resultDimensions.viewport);
  expect(runtimeErrors).toEqual([]);
});

test('mobile layout, keyboard selection, and local questionnaire resume', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await expect(page.locator('#start')).toBeVisible();
  await page.locator('#start').click();
  const firstOption = page.locator('#options button').first();
  await firstOption.focus();
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await expect(page.locator('#options button').nth(1)).toHaveAttribute('aria-pressed', 'true');
  await page.locator('#next').click();
  await expect(page.locator('#step')).toContainText('02 / 19');

  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('soulatlas.quiz.v1')));
  expect(saved.step).toBe(1);
  expect(saved.answers['0']).toBe(1);
  expect(JSON.stringify(saved)).not.toContain('birthplace');

  await page.reload();
  await expect(page.locator('#start')).toContainText('Resume your journey');
  await page.locator('#start').click();
  await expect(page.locator('#step')).toContainText('02 / 19');
  await page.locator('#back').click();
  await expect(page.locator('#options button').nth(1)).toHaveAttribute('aria-pressed', 'true');
  const dimensions = await page.evaluate(() => ({ viewport: window.innerWidth, document: document.documentElement.scrollWidth }));
  expect(dimensions.document).toBeLessThanOrEqual(dimensions.viewport);
});
