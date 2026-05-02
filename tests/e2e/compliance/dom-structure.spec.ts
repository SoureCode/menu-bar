import { expect, test } from '@playwright/test';
import { focusIntoMenubar, openRootMenuFromFocusedBarItem, selectors } from '../helpers/menuBarHarness';

test.describe('Compliance 7: DOM Structure', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('7.1 Submenu adjacent to parent menuitem', async ({ page }) => {
    await focusIntoMenubar(page);
    await openRootMenuFromFocusedBarItem(page);

    const submenuTrigger = page.locator('.menu-item[aria-haspopup="true"]').first();
    const submenu = submenuTrigger.locator('> .menu');
    await expect(submenu).toHaveCount(1);
  });

  test('7.2 Wrapper elements have role none', async ({ page }) => {
    const barItemWrappers = page.locator('.menu-bar-item[role="none"]');
    const count = await barItemWrappers.count();
    expect(count).toBe(3);
  });

  test('7.3 role group wraps radio items', async ({ page }) => {
    await focusIntoMenubar(page);
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowDown');

    const groups = page.locator('[role="group"]');
    const count = await groups.count();
    expect(count).toBeGreaterThanOrEqual(1);

    const radiosInFirstGroup = groups.first().locator('[role="menuitemradio"]');
    expect(await radiosInFirstGroup.count()).toBeGreaterThanOrEqual(2);
  });

  test('7.4 Labeling on every menubar', async ({ page }) => {
    const menubar = page.locator('[role="menubar"]');
    await expect(menubar).toHaveAttribute('aria-label');
  });

  test('7.5 Labeling on every menu', async ({ page }) => {
    await focusIntoMenubar(page);
    await openRootMenuFromFocusedBarItem(page);

    const menus = page.locator('[role="menu"]');
    const count = await menus.count();

    for (let i = 0; i < count; i++) {
      await expect(menus.nth(i)).toHaveAttribute('aria-label');
    }
  });

  test('7.6 Labeling on every group', async ({ page }) => {
    await focusIntoMenubar(page);
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowDown');

    const groups = page.locator('[role="group"]');
    const count = await groups.count();

    for (let i = 0; i < count; i++) {
      await expect(groups.nth(i)).toHaveAttribute('aria-label');
    }
  });
});
