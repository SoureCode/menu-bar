import { expect, test } from '@playwright/test';
import { focusIntoMenubar, openRootMenuFromFocusedBarItem, selectors } from '../helpers/menuBarHarness';

test.describe('Compliance 1: Roles', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('1.1 menubar role on container', async ({ page }) => {
    await expect(page.locator(selectors.menubar)).toHaveAttribute('role', 'menubar');
  });

  test('1.2 menu role on submenu containers', async ({ page }) => {
    await focusIntoMenubar(page);
    await openRootMenuFromFocusedBarItem(page);

    await expect(page.locator('.menu:not([hidden]) .menu-list').first()).toHaveAttribute('role', 'menu');
  });

  test('1.3 menuitem role on actionable items', async ({ page }) => {
    await expect(page.locator(selectors.topLevelItem(0))).toHaveAttribute('role', 'menuitem');

    await focusIntoMenubar(page);
    await openRootMenuFromFocusedBarItem(page);

    const firstMenuItem = page.locator('.menu:not([hidden]) > .menu-list > .menu-item').first();
    await expect(firstMenuItem).toHaveAttribute('role', 'menuitem');
  });

  test('1.4 menuitemcheckbox role on checkbox items', async ({ page }) => {
    await focusIntoMenubar(page);
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowDown');

    const checkboxItem = page.locator('.menu:not([hidden]) [role="menuitemcheckbox"]').first();
    await expect(checkboxItem).toBeVisible();
  });

  test('1.5 menuitemradio role on radio items', async ({ page }) => {
    await focusIntoMenubar(page);
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowDown');

    const radioItem = page.locator('.menu:not([hidden]) [role="menuitemradio"]').first();
    await expect(radioItem).toBeVisible();
  });

  test('1.6 separator role on dividers', async ({ page }) => {
    await focusIntoMenubar(page);
    await openRootMenuFromFocusedBarItem(page);

    const separators = page.locator('.menu:not([hidden]) [role="separator"]');
    expect(await separators.count()).toBeGreaterThan(0);
  });

  test('1.7 none/presentation on wrapper elements', async ({ page }) => {
    const barItemWrapper = page.locator('.menu-bar-item').first();
    await expect(barItemWrapper).toHaveAttribute('role', 'none');
  });

  test('1.8 group role wrapping menuitemradio sets', async ({ page }) => {
    await focusIntoMenubar(page);
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowDown');

    const group = page.locator('.menu:not([hidden]) [role="group"]').first();
    await expect(group).toBeVisible();
    await expect(group).toHaveAttribute('aria-label');

    const radiosInGroup = group.locator('[role="menuitemradio"]');
    await expect(radiosInGroup).toHaveCount(3);
  });
});
