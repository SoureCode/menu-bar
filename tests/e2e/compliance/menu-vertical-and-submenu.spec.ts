import { expect, test } from '@playwright/test';
import {
  expectFocusedMenuItemText,
  focusIntoMenubar,
  openRootMenuFromFocusedBarItem,
  selectors,
} from '../helpers/menuBarHarness';

test.describe('Compliance: Vertical Menu and Submenu Navigation', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('ArrowDown/ArrowUp/Home/End navigate vertical menu with wrap', async ({ page }) => {
    await focusIntoMenubar(page);
    await openRootMenuFromFocusedBarItem(page);

    await expectFocusedMenuItemText(page, 'New File');

    await page.keyboard.press('ArrowDown');
    await expectFocusedMenuItemText(page, 'New Window');

    await page.keyboard.press('ArrowUp');
    await expectFocusedMenuItemText(page, 'New File');

    await page.keyboard.press('ArrowUp');
    await expectFocusedMenuItemText(page, 'Quit');

    await page.keyboard.press('Home');
    await expectFocusedMenuItemText(page, 'New File');

    await page.keyboard.press('End');
    await expectFocusedMenuItemText(page, 'Quit');
  });

  test('Submenu Right/Left/Escape behavior and cross-root Right behavior', async ({ page }) => {
    await focusIntoMenubar(page);
    await openRootMenuFromFocusedBarItem(page);

    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    await expectFocusedMenuItemText(page, 'Open Recent');

    await page.keyboard.press('ArrowRight');
    await expect(page.locator(selectors.visibleMenus)).toHaveCount(2);
    await expectFocusedMenuItemText(page, 'Project A');

    await page.keyboard.press('ArrowLeft');
    await expect(page.locator(selectors.visibleMenus)).toHaveCount(1);
    await expectFocusedMenuItemText(page, 'Open Recent');

    await page.keyboard.press('ArrowRight');
    await expect(page.locator(selectors.visibleMenus)).toHaveCount(2);

    await page.keyboard.press('Escape');
    await expect(page.locator(selectors.visibleMenus)).toHaveCount(1);
    await expectFocusedMenuItemText(page, 'Open Recent');

    await page.keyboard.press('ArrowDown');
    await expectFocusedMenuItemText(page, 'Auto Save');

    await page.keyboard.press('ArrowRight');
    await expectFocusedMenuItemText(page, 'Undo');
    await expect(page.locator(selectors.visibleMenus)).toHaveCount(1);
  });
});
