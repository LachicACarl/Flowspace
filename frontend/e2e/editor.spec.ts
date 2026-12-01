import { expect, test } from '@playwright/test';

test('edits text, persists a local draft, and restores it after navigation', async ({ page }) => {
  const browserErrors: string[] = [];
  page.on('pageerror', error => browserErrors.push(error.message));
  page.on('console', message => {
    if (message.type() === 'error') browserErrors.push(message.text());
  });
  page.on('response', response => {
    if (response.status() >= 400) browserErrors.push(`${response.status()} ${response.url()}`);
  });

  await page.goto('/');
  const recent = page.locator('button.recent-item').filter({ hasText: 'Product launch plan' });
  await recent.evaluate(element => (element as HTMLButtonElement).click());
  await expect(page).toHaveURL(/\/editor\/p1$/);
  await expect(page.getByRole('textbox', { name: 'Page title' })).toHaveValue('Product launch plan', { timeout: 30_000 });

  const editor = page.getByRole('textbox').last();
  await expect(editor).toBeVisible();
  await editor.click();
  await page.keyboard.press('Control+End');
  await page.keyboard.press('Enter');
  await page.keyboard.type('Browser verification text');
  await expect(editor).toContainText('Browser verification text');
  await expect.poll(() => page.evaluate(() => localStorage.getItem('flowspace:draft:p1'))).toContain('Browser verification text');

  await page.getByRole('button', { name: 'Add to favorites' }).click();
  await page.reload();
  await expect(page.locator('.bn-editor')).toContainText('Browser verification text');
  await expect(page.getByRole('button', { name: 'Remove favorite' })).toBeVisible();
  expect(browserErrors).toEqual([]);
});

test('slash menu creates a heading, list, checklist, and code block', async ({ page }) => {
  await page.goto('/');
  await page.locator('button.recent-item').filter({ hasText: 'Product launch plan' }).evaluate(element => (element as HTMLButtonElement).click());
  const editor = page.getByRole('textbox').last();
  await expect(editor).toBeVisible();
  await editor.click();
  await page.keyboard.press('Control+End');
  await page.keyboard.press('Enter');
  await page.keyboard.type('/heading 2');
  await expect(page.getByText('Heading 2', { exact: true }).last()).toBeVisible();
  await page.keyboard.press('Enter');
  await page.keyboard.type('Browser heading');
  await expect(page.locator('h2')).toContainText('Browser heading');

  await page.keyboard.press('Enter');
  await page.keyboard.type('/bullet list');
  await page.keyboard.press('Enter');
  await page.keyboard.type('Browser list item');
  await expect(page.locator('[data-content-type="bulletListItem"]').filter({ hasText: 'Browser list item' })).toBeVisible();

  await page.keyboard.press('Enter');
  await page.keyboard.type('/checklist');
  await page.keyboard.press('Enter');
  await page.keyboard.type('Browser checklist item');
  await expect(page.locator('[data-content-type="checkListItem"]').filter({ hasText: 'Browser checklist item' })).toBeVisible();

  await page.keyboard.press('Enter');
  await page.keyboard.type('/code block');
  await page.keyboard.press('Enter');
  await page.keyboard.type('const verified = true;');
  await expect(page.locator('[data-content-type="codeBlock"]')).toContainText('const verified = true;');
});

for (const viewport of [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'tablet', width: 768, height: 1024 },
  { name: 'mobile', width: 390, height: 844 },
]) {
  test(`editor layout fits ${viewport.name}`, async ({ page }) => {
    await page.setViewportSize({ width: viewport.width, height: viewport.height });
    await page.goto('/editor/p1');
    await expect(page.getByRole('textbox', { name: 'Page title' })).toBeVisible();
    const widths = await page.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      document: document.documentElement.scrollWidth,
    }));
    expect(widths.document).toBeLessThanOrEqual(widths.viewport + 1);
  });

  test(`dashboard, task, database, and account screens render at ${viewport.name} width`, async ({ page }) => {
    await page.setViewportSize({ width: viewport.width, height: viewport.height });
    for (const [path, heading] of [['/', 'Good morning, Maya'], ['/tasks', 'Tasks'], ['/databases', 'Content calendar'], ['/settings/accounts', 'Accounts']]) {
      await page.goto(path);
      await expect(page.getByRole('heading', { name: heading })).toBeVisible();
      const widths = await page.evaluate(() => ({ viewport: document.documentElement.clientWidth, document: document.documentElement.scrollWidth }));
      expect(widths.document, `horizontal overflow on ${path}: ${widths.document}px in ${widths.viewport}px`).toBeLessThanOrEqual(widths.viewport + 1);
    }
  });
}
