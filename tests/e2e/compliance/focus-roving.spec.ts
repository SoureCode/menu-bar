import { expect, test } from '@playwright/test';
import { focusIntoMenubar, selectors } from '../helpers/menuBarHarness';

test.describe('Compliance: Focus and Roving Tabindex', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('Tab enters menubar, Shift+Tab exits, menubar roving is enforced', async ({ page }) => {
    await page.evaluate(() => {
      const before = document.createElement('button');
      before.id = 'before-menu';
      before.textContent = 'before';
      document.body.prepend(before);
    });

    await page.locator('#before-menu').focus();
    await focusIntoMenubar(page);

    await expect(page.locator(selectors.topLevelItem(0))).toBeFocused();
    await expect(page.locator(selectors.topLevelItem(0))).toHaveAttribute('tabindex', '0');
    await expect(page.locator(selectors.topLevelItem(1))).toHaveAttribute('tabindex', '-1');

    await page.keyboard.press('Shift+Tab');
    await expect(page.locator('#before-menu')).toBeFocused();
  });

  test('Exactly one tabindex=0 in active composite context', async ({ page }) => {
    await focusIntoMenubar(page);
    await page.keyboard.press('ArrowDown');

    const zeroTabbables = page.locator(`${selectors.topLevelItems}[tabindex=\"0\"], ${selectors.visibleMenuItems}[tabindex=\"0\"]`);
    await expect(zeroTabbables).toHaveCount(1);
  });
});
