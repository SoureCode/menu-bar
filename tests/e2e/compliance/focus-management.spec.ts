import { expect, test } from '@playwright/test';
import { expectFocusedMenuItemText, focusIntoMenubar, openRootMenuFromFocusedBarItem, selectors } from '../helpers/menuBarHarness';

test.describe('Compliance 5: Focus Management', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('5.1 Roving tabindex — one item has tabindex 0', async ({ page }) => {
    const zeroItems = page.locator(`${selectors.topLevelItems}[tabindex="0"]`);
    await expect(zeroItems).toHaveCount(1);
  });

  test('5.2 All other menubar items have tabindex -1', async ({ page }) => {
    const minusOneItems = page.locator(`${selectors.topLevelItems}[tabindex="-1"]`);
    await expect(minusOneItems).toHaveCount(2);
  });

  test('5.3 All submenu items have tabindex -1 initially', async ({ page }) => {
    await focusIntoMenubar(page);
    await openRootMenuFromFocusedBarItem(page);

    const items = page.locator('.menu:not([hidden]) > .menu-list > .menu-item[tabindex="-1"]');
    const focusedItem = page.locator('.menu:not([hidden]) > .menu-list > .menu-item[tabindex="0"]');

    const minusOneCount = await items.count();
    const zeroCount = await focusedItem.count();

    expect(minusOneCount).toBeGreaterThan(0);
    expect(zeroCount).toBe(1);
  });

  test('5.4 Focus moves to first submenu item on open', async ({ page }) => {
    await focusIntoMenubar(page);
    await openRootMenuFromFocusedBarItem(page);

    await expectFocusedMenuItemText(page, 'New File');
  });

  test('5.5 Focus returns to parent on submenu close (Escape)', async ({ page }) => {
    await focusIntoMenubar(page);
    await openRootMenuFromFocusedBarItem(page);

    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowRight');
    await expectFocusedMenuItemText(page, 'Project A');

    await page.keyboard.press('Escape');
    await expectFocusedMenuItemText(page, 'Open Recent');
  });

  test('5.6 Focus returns to bar item on top-level close (Escape)', async ({ page }) => {
    await focusIntoMenubar(page);
    await openRootMenuFromFocusedBarItem(page);

    await page.keyboard.press('Escape');
    await expect(page.locator(selectors.topLevelItem(0))).toBeFocused();
  });

  test('5.7 Focus leaves system on Tab', async ({ page }) => {
    await focusIntoMenubar(page);
    await openRootMenuFromFocusedBarItem(page);

    await page.keyboard.press('Tab');
    await expect(page.locator(selectors.visibleMenus)).toHaveCount(0);

    const isOnMenuItem = await page.evaluate(() => {
      return document.activeElement?.closest('.menu-item') !== null;
    });

    expect(isOnMenuItem).toBe(false);
  });

  test('5.8 Disabled items remain focusable', async ({ page }) => {
    await focusIntoMenubar(page);
    await openRootMenuFromFocusedBarItem(page);

    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowDown');

    await expectFocusedMenuItemText(page, 'Project B');

    const focused = page.locator('.menu-item:focus');
    await expect(focused).toHaveAttribute('aria-disabled', 'true');
  });

  test('5.9 Disabled items not activatable', async ({ page }) => {
    await focusIntoMenubar(page);
    await openRootMenuFromFocusedBarItem(page);

    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowDown');

    await page.keyboard.press('Enter');
    await expect(page.locator(selectors.visibleMenus)).toHaveCount(2);
  });

  test('5.10 Separators never receive focus', async ({ page }) => {
    await focusIntoMenubar(page);
    await openRootMenuFromFocusedBarItem(page);

    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    await expectFocusedMenuItemText(page, 'Open Recent');

    await page.keyboard.press('ArrowDown');
    await expectFocusedMenuItemText(page, 'Auto Save');
  });

  test('5.11 Focus memory — Tab back returns to last focused bar item', async ({ page }) => {
    await focusIntoMenubar(page);
    await page.keyboard.press('ArrowRight');
    await expect(page.locator(selectors.topLevelItem(1))).toBeFocused();

    await page.keyboard.press('Tab');
    await page.keyboard.press('Shift+Tab');

    await expect(page.locator(selectors.topLevelItem(1))).toBeFocused();
  });
});
