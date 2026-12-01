import { expect, test } from '@playwright/test';

test('dashboard mascot animates, preserves its image ratio, and honors reduced motion', async ({ page }) => {
  const browserErrors: string[] = [];
  page.on('pageerror', error => browserErrors.push(error.message));
  page.on('console', message => {
    if (message.type() === 'error') browserErrors.push(message.text());
  });
  page.on('response', response => {
    if (response.status() >= 400) browserErrors.push(`${response.status()} ${response.url()}`);
  });

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const mascot = page.locator('.welcome-mascot');
  await expect(mascot).toBeVisible();
  await expect.poll(() => mascot.evaluate(image => (image as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  const details = await mascot.evaluate(image => {
    const style = getComputedStyle(image);
    const rect = image.getBoundingClientRect();
    return {
      source: new URL((image as HTMLImageElement).currentSrc).pathname,
      naturalRatio: (image as HTMLImageElement).naturalWidth / (image as HTMLImageElement).naturalHeight,
      renderedRatio: rect.width / rect.height,
      animationName: style.animationName,
      animationDuration: style.animationDuration,
    };
  });
  expect(details.source).toBe('/assets/mascot.png');
  expect(details.naturalRatio).toBe(1.5);
  expect(details.renderedRatio).toBeCloseTo(details.naturalRatio, 1);
  expect(details.animationName).toBe('mascot-idle');
  expect(details.animationDuration).toBe('3.6s');
  const sidebarAnimation = await page.locator('.sidebar .brand-mascot img').evaluate(image => getComputedStyle(image).animationName);
  expect(sidebarAnimation).toBe('none');
  expect(await mascot.evaluate(image => image.classList.contains('mascot-float'))).toBe(true);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect(await page.evaluate(() => {
    const title = document.querySelector('.welcome h1')!.getBoundingClientRect();
    const image = document.querySelector('.welcome-mascot')!.getBoundingClientRect();
    return title.left < image.right && image.left < title.right && title.top < image.bottom && image.top < title.bottom;
  })).toBe(false);

  await page.screenshot({ path: 'test-results/mascot-dashboard-desktop.png' });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect.poll(() => mascot.evaluate(image => getComputedStyle(image).animationName)).toBe('none');
  await expect.poll(() => page.evaluate(() => document.getAnimations().filter(animation => animation.playState === 'running').length)).toBe(0);

  await page.setViewportSize({ width: 390, height: 844 });
  await expect(mascot).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect(await page.evaluate(() => {
    const title = document.querySelector('.welcome h1')!.getBoundingClientRect();
    const image = document.querySelector('.welcome-mascot')!.getBoundingClientRect();
    return title.left < image.right && image.left < title.right && title.top < image.bottom && image.top < title.bottom;
  })).toBe(false);
  await page.screenshot({ path: 'test-results/mascot-dashboard-mobile.png' });
  expect(browserErrors).toEqual([]);
});

test('auth and collection empty states use the animated mascot selectively', async ({ page }) => {
  const browserErrors: string[] = [];
  page.on('pageerror', error => browserErrors.push(error.message));
  page.on('console', message => {
    if (message.type() === 'error') browserErrors.push(message.text());
  });
  page.on('response', response => {
    if (response.status() >= 400) browserErrors.push(`${response.status()} ${response.url()}`);
  });

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/login');
  const desktopAuthMascot = page.locator('.auth-aside .auth-mascot');
  await expect(desktopAuthMascot).toBeVisible();
  await expect(desktopAuthMascot).toHaveAttribute('alt', 'Blue Flowspace mascot reading a notebook');
  expect(await desktopAuthMascot.evaluate(image => (image as HTMLImageElement).naturalWidth / (image as HTMLImageElement).naturalHeight)).toBe(1.5);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: 'test-results/mascot-auth-desktop.png' });

  await page.setViewportSize({ width: 390, height: 844 });
  const mobileAuthMascot = page.locator('.auth-mobile-mascot');
  await expect(mobileAuthMascot).toBeVisible();
  expect(await mobileAuthMascot.evaluate(image => (image as HTMLImageElement).naturalWidth / (image as HTMLImageElement).naturalHeight)).toBe(1.5);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect(await page.evaluate(() => {
    const mascot = document.querySelector('.auth-mobile-mascot')!.getBoundingClientRect();
    const heading = document.querySelector('.auth-box h1')!.getBoundingClientRect();
    return mascot.left < heading.right && heading.left < mascot.right && mascot.top < heading.bottom && heading.top < mascot.bottom;
  })).toBe(false);
  await page.screenshot({ path: 'test-results/mascot-auth-mobile.png' });
  await page.goto('/trash');
  const emptyMascot = page.locator('.empty-state-mascot');
  await expect(emptyMascot).toBeVisible();
  await expect(emptyMascot).toHaveAttribute('alt', '');
  await expect(emptyMascot).toHaveAttribute('aria-hidden', 'true');
  expect(browserErrors).toEqual([]);
});

test('a failed mascot image has an accessible, layout-preserving fallback', async ({ page }) => {
  await page.route('**/assets/mascot.png', route => route.abort());
  await page.goto('/');
  const fallback = page.locator('.welcome-mascot[data-mascot-fallback]');
  await expect(fallback).toBeVisible();
  await expect(fallback).toHaveAttribute('role', 'img');
  await expect(fallback).toHaveAttribute('aria-label', 'A calm blue mascot reading a notebook (image unavailable)');
  const size = await fallback.evaluate(element => ({ width: element.getBoundingClientRect().width, height: element.getBoundingClientRect().height }));
  expect(size.width / size.height).toBeCloseTo(1.5, 1);
});

test('the route loading mascot appears and respects reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.route(/\/assets\/Tasks-[^/]+\.js$/, async route => {
    await new Promise(resolve => setTimeout(resolve, 1200));
    await route.continue();
  });
  await page.goto('/tasks');
  const loadingMascot = page.locator('.module-loading .loading-mascot');
  await expect(loadingMascot).toBeVisible();
  await expect.poll(() => loadingMascot.evaluate(image => getComputedStyle(image).animationName)).toBe('none');
  await expect(page.getByRole('heading', { name: 'Tasks' })).toBeVisible();
});
