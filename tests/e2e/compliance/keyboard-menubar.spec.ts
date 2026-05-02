import { expect, test } from '@playwright/test';
import { expectFocusedMenuItemText, focusIntoMenubar, openRootMenuFromFocusedBarItem, selectors } from '../helpers/menuBarHarness';

test.describe('Compliance 3: Keyboard — Menubar Level', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('3.1 Tab moves focus into menubar', async ({ page }) => {
    await focusIntoMenubar(page);
    await expect(page.locator(selectors.topLevelItem(0))).toBeFocused();
  });

  test('3.2 Tab while inside menu system exits and closes all', async ({ page }) => {
    await focusIntoMenubar(page);
    await openRootMenuFromFocusedBarItem(page);
    await expect(page.locator(selectors.visibleMenus)).toHaveCount(1);

    await page.keyboard.press('Tab');
    await expect(page.locator(selectors.visibleMenus)).toHaveCount(0);
  });

  test('3.3 Shift+Tab exits and closes all', async ({ page }) => {
    await focusIntoMenubar(page);
    await openRootMenuFromFocusedBarItem(page);

    await page.keyboard.press('Shift+Tab');
    await expect(page.locator(selectors.visibleMenus)).toHaveCount(0);
  });

  test('3.4 Enter opens submenu, focus to first item', async ({ page }) => {
    await focusIntoMenubar(page);
    await page.keyboard.press('Enter');

    await expect(page.locator(selectors.visibleMenus)).toHaveCount(1);
    await expectFocusedMenuItemText(page, 'New File');
  });

  test('3.5 Space opens submenu, focus to first item', async ({ page }) => {
    await focusIntoMenubar(page);
    await page.keyboard.press(' ');

    await expect(page.locator(selectors.visibleMenus)).toHaveCount(1);
    await expectFocusedMenuItemText(page, 'New File');
  });

  test('3.6 Down Arrow opens submenu, focus to first item', async ({ page }) => {
    await focusIntoMenubar(page);
    await page.keyboard.press('ArrowDown');

    await expect(page.locator(selectors.visibleMenus)).toHaveCount(1);
    await expectFocusedMenuItemText(page, 'New File');
  });

  test('3.7 Up Arrow opens submenu, focus to last item', async ({ page }) => {
    await focusIntoMenubar(page);
    await page.keyboard.press('ArrowUp');

    await expect(page.locator(selectors.visibleMenus)).toHaveCount(1);
    await expectFocusedMenuItemText(page, 'Quit');
  });

  test('3.8 Right Arrow moves to next menubar item (wraps)', async ({ page }) => {
    await focusIntoMenubar(page);

    await page.keyboard.press('ArrowRight');
    await expect(page.locator(selectors.topLevelItem(1))).toBeFocused();

    await page.keyboard.press('ArrowRight');
    await expect(page.locator(selectors.topLevelItem(2))).toBeFocused();

    await page.keyboard.press('ArrowRight');
    await expect(page.locator(selectors.topLevelItem(0))).toBeFocused();
  });

  test('3.9 Left Arrow moves to previous menubar item (wraps)', async ({ page }) => {
    await focusIntoMenubar(page);

    await page.keyboard.press('ArrowLeft');
    await expect(page.locator(selectors.topLevelItem(2))).toBeFocused();

    await page.keyboard.press('ArrowLeft');
    await expect(page.locator(selectors.topLevelItem(1))).toBeFocused();
  });

  test('3.10 Home moves focus to first menubar item', async ({ page }) => {
    await focusIntoMenubar(page);
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowRight');

    await page.keyboard.press('Home');
    await expect(page.locator(selectors.topLevelItem(0))).toBeFocused();
  });

  test('3.11 End moves focus to last menubar item', async ({ page }) => {
    await focusIntoMenubar(page);

    await page.keyboard.press('End');
    await expect(page.locator(selectors.topLevelItem(2))).toBeFocused();
  });

  test('3.12 Character key moves to matching item', async ({ page }) => {
    await focusIntoMenubar(page);

    await page.keyboard.press('e');
    await expect(page.locator(selectors.topLevelItem(1))).toBeFocused();

    await page.keyboard.press('v');
    await expect(page.locator(selectors.topLevelItem(2))).toBeFocused();
  });
});
