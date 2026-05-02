import { expect, test } from '@playwright/test';
import {
  expectFocusedMenuItemText,
  focusIntoMenubar,
  openRootMenuFromFocusedBarItem,
  selectors,
} from '../helpers/menuBarHarness';

test.describe('Compliance: Activation, Disabled, Typeahead', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('Enter activates normal items (closes menu)', async ({ page }) => {
    await focusIntoMenubar(page);
    await openRootMenuFromFocusedBarItem(page);

    await page.keyboard.press('Enter');
    await expect(page.locator(selectors.visibleMenus)).toHaveCount(0);
  });

  test('Space/Enter do not activate disabled items (menu stays open)', async ({ page }) => {
    await focusIntoMenubar(page);
    await openRootMenuFromFocusedBarItem(page);

    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowRight');

    await expectFocusedMenuItemText(page, 'Project A');
    await page.keyboard.press('ArrowDown');
    await expectFocusedMenuItemText(page, 'Project B');

    await page.keyboard.press('Space');
    await expect(page.locator(selectors.visibleMenus)).toHaveCount(2);

    await page.keyboard.press('Enter');
    await expect(page.locator(selectors.visibleMenus)).toHaveCount(2);
  });

  test('Typeahead moves focus to matching item', async ({ page }) => {
    await focusIntoMenubar(page);
    await openRootMenuFromFocusedBarItem(page);

    await page.keyboard.press('q');
    await expectFocusedMenuItemText(page, 'Quit');
  });

  test('Typeahead wraps around', async ({ page }) => {
    await focusIntoMenubar(page);
    await openRootMenuFromFocusedBarItem(page);

    await page.keyboard.press('End');
    await expectFocusedMenuItemText(page, 'Quit');

    await page.keyboard.press('n');
    await expectFocusedMenuItemText(page, 'New File');
  });
});
