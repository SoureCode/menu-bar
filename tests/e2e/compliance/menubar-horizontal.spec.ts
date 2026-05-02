import { expect, test } from '@playwright/test';
import { focusIntoMenubar, selectors } from '../helpers/menuBarHarness';

test.describe('Compliance: Horizontal Menubar Navigation', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('ArrowRight/ArrowLeft wrap and Home/End jump', async ({ page }) => {
    await focusIntoMenubar(page);
    await expect(page.locator(selectors.topLevelItem(0))).toBeFocused();

    await page.keyboard.press('ArrowRight');
    await expect(page.locator(selectors.topLevelItem(1))).toBeFocused();

    await page.keyboard.press('ArrowRight');
    await expect(page.locator(selectors.topLevelItem(2))).toBeFocused();

    await page.keyboard.press('ArrowRight');
    await expect(page.locator(selectors.topLevelItem(0))).toBeFocused();

    await page.keyboard.press('ArrowLeft');
    await expect(page.locator(selectors.topLevelItem(2))).toBeFocused();

    await page.keyboard.press('Home');
    await expect(page.locator(selectors.topLevelItem(0))).toBeFocused();

    await page.keyboard.press('End');
    await expect(page.locator(selectors.topLevelItem(2))).toBeFocused();
  });

  test('ArrowDown/Enter/Space open focused top-level submenu', async ({ page }) => {
    await focusIntoMenubar(page);

    await page.keyboard.press('ArrowDown');
    await expect(page.locator(selectors.visibleMenus)).toHaveCount(1);

    await page.keyboard.press('Escape');
    await page.keyboard.press('Enter');
    await expect(page.locator(selectors.visibleMenus)).toHaveCount(1);

    await page.keyboard.press('Escape');
    await page.keyboard.press(' ');
    await expect(page.locator(selectors.visibleMenus)).toHaveCount(1);
  });
});
