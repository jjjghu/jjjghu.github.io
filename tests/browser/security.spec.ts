import { expect, test } from '@playwright/test';

test('malformed or blocked storage cannot break the list and language control', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', { get() { throw new Error('Storage denied'); } });
  });
  await page.goto('/');
  await expect(page.locator('#post-list')).toBeVisible();
  await page.locator('#text-search').fill('add two numbers');
  await expect(page.locator('.file-row:visible')).toHaveCount(1);
  await page.locator('#lang-toggle').click();
  await expect(page.locator('.file-row:visible')).toContainText('Add Two Numbers');
  expect(errors).toEqual([]);
});

test('corrupt stored preferences are ignored', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('activeThemeId', '__proto__');
    localStorage.setItem('tagPreference', 'null');
  });
  await page.goto('/');
  await expect(page.locator('#post-list')).toBeVisible();
});

for (const width of [1280, 390]) {
  test(`built pages render assets and enforce CSP at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
    await page.goto('/range-sum-query-2d---immutable');
    await expect(page.locator('pre.astro-code').first()).toBeVisible();
    await expect(page.locator('.katex').first()).toBeVisible();
    await expect.poll(() => page.locator('article img').evaluateAll(images => images.every(image => (image as HTMLImageElement).complete && (image as HTMLImageElement).naturalWidth > 0))).toBe(true);
    expect(await page.locator('article img').count()).toBeGreaterThan(0);
    await page.screenshot({ path: `test-results/article-${width}.png`, fullPage: true });
    // 太陽月亮按鈕切到淺色；遊戲主題（長按兩秒的彩蛋）重新載入後仍在，樣式檔沒被 CSP 擋下
    await page.locator('#theme-toggle').click();
    await expect(page.locator('html')).toHaveClass(/light/);
    await page.evaluate(() => localStorage.setItem('activeThemeId', 'game'));
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'game');
    // 重新載入時由 Layout.astro 以內嵌 <style> 套用（頁面上切換才是 <link>）
    await expect(page.locator('style[data-theme-id="game"]')).toHaveCount(1);
    expect(errors).toEqual([]);
    await page.evaluate(() => {
      const script = document.createElement('script');
      script.textContent = 'window.injectedScriptRan = true';
      document.head.appendChild(script);
    });
    expect(await page.evaluate(() => (window as any).injectedScriptRan)).toBeUndefined();
  });
}
