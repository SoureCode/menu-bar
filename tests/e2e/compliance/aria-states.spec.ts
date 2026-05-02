import { expect, test } from '@playwright/test';
import { focusIntoMenubar, openRootMenuFromFocusedBarItem, selectors } from '../helpers/menuBarHarness';

test.describe('Compliance 2: ARIA States and Properties', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('2.1 aria-haspopup on items with submenu', async ({ page }) => {
    await expect(page.locator(selectors.topLevelItem(0))).toHaveAttribute('aria-haspopup', 'true');

    await focusIntoMenubar(page);
    await openRootMenuFromFocusedBarItem(page);

    const submenuTrigger = page.locator('.menu-item[aria-haspopup="true"]').first();
    await expect(submenuTrigger).toBeVisible();
  });

  test('2.2 aria-expanded toggled on open/close', async ({ page }) => {
    const button = page.locator(selectors.topLevelItem(0));
    await expect(button).toHaveAttribute('aria-expanded', 'false');

    await focusIntoMenubar(page);
    await openRootMenuFromFocusedBarItem(page);
    await expect(button).toHaveAttribute('aria-expanded', 'true');

    await page.keyboard.press('Escape');
    await expect(button).toHaveAttribute('aria-expanded', 'false');
  });

  test('2.3 aria-checked on menuitemcheckbox', async ({ page }) => {
    await focusIntoMenubar(page);
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowDown');

    const checkbox = page.locator('[role="menuitemcheckbox"]').first();
    const checked = await checkbox.getAttribute('aria-checked');
    expect(checked === 'true' || checked === 'false').toBeTruthy();
  });

  test('2.4 aria-checked on menuitemradio', async ({ page }) => {
    await focusIntoMenubar(page);
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowDown');

    const radio = page.locator('[role="menuitemradio"]').first();
    const checked = await radio.getAttribute('aria-checked');
    expect(checked === 'true' || checked === 'false').toBeTruthy();
  });

  test('2.5 aria-disabled on disabled items', async ({ page }) => {
    await focusIntoMenubar(page);
    await openRootMenuFromFocusedBarItem(page);

    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowDown');

    const disabledItem = page.locator('.menu-item[aria-disabled="true"]').first();
    await expect(disabledItem).toBeVisible();
  });

  test('2.6 aria-label on menubar', async ({ page }) => {
    await expect(page.locator(selectors.menubar)).toHaveAttribute('aria-label', 'Application menu');
  });

  test('2.7 aria-label on menu', async ({ page }) => {
    await focusIntoMenubar(page);
    await openRootMenuFromFocusedBarItem(page);

    const menuList = page.locator('.menu:not([hidden]) .menu-list').first();
    await expect(menuList).toHaveAttribute('aria-label', 'File');
  });

  test('2.8 aria-label on group', async ({ page }) => {
    await focusIntoMenubar(page);
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowDown');

    const group = page.locator('[role="group"]').first();
    await expect(group).toHaveAttribute('aria-label');
  });

  test('2.9 aria-orientation horizontal on menubar', async ({ page }) => {
    await expect(page.locator(selectors.menubar)).toHaveAttribute('aria-orientation', 'horizontal');
  });

  test('2.10 aria-orientation vertical on menu', async ({ page }) => {
    await focusIntoMenubar(page);
    await openRootMenuFromFocusedBarItem(page);

    const menuList = page.locator('.menu:not([hidden]) .menu-list').first();
    await expect(menuList).toHaveAttribute('aria-orientation', 'vertical');
  });

  test('2.11 aria-hidden on decorative icons and indicators', async ({ page }) => {
    await focusIntoMenubar(page);
    await openRootMenuFromFocusedBarItem(page);

    const icon = page.locator('.menu-icon[aria-hidden="true"]').first();
    await expect(icon).toBeVisible();

    const indicator = page.locator('.menu-submenu-indicator[aria-hidden="true"]').first();
    await expect(indicator).toBeVisible();
  });

  test('2.12 aria-controls references menu list id', async ({ page }) => {
    const button = page.locator(selectors.topLevelItem(0));
    const controlsId = await button.getAttribute('aria-controls');
    expect(controlsId).toBeTruthy();

    const menu = page.locator(`#${controlsId}`);
    await expect(menu).toHaveAttribute('role', 'menu');
  });

  test('2.13 tabindex roving on menubar items', async ({ page }) => {
    await expect(page.locator(selectors.topLevelItem(0))).toHaveAttribute('tabindex', '0');
    await expect(page.locator(selectors.topLevelItem(1))).toHaveAttribute('tabindex', '-1');
    await expect(page.locator(selectors.topLevelItem(2))).toHaveAttribute('tabindex', '-1');
  });

  test('2.14 tabindex -1 on all submenu items', async ({ page }) => {
    await focusIntoMenubar(page);
    await openRootMenuFromFocusedBarItem(page);

    const items = page.locator('.menu:not([hidden]) > .menu-list > .menu-item');
    const count = await items.count();

    for (let i = 1; i < count; i++) {
      await expect(items.nth(i)).toHaveAttribute('tabindex', '-1');
    }
  });
});
