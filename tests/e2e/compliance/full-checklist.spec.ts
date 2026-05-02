import { expect, test } from '@playwright/test';
import {
  expectFocusedMenuItemText,
  focusIntoMenubar,
  openRootMenuFromFocusedBarItem,
  selectors,
} from '../helpers/menuBarHarness';

test.describe('Compliance: Full Requirement Checklist', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('1) Tab entry can return to last focused menubar item', async ({ page }) => {
    await focusIntoMenubar(page);
    await page.keyboard.press('ArrowRight');
    await expect(page.locator(selectors.topLevelItem(1))).toBeFocused();

    await page.keyboard.press('Tab');
    await page.keyboard.press('Shift+Tab');

    await expect(page.locator(selectors.topLevelItem(1))).toBeFocused();
  });

  test('5/6) ArrowLeft at root menu moves to previous menubar item and Escape closes root menu', async ({ page }) => {
    await focusIntoMenubar(page);
    await openRootMenuFromFocusedBarItem(page);

    await page.keyboard.press('ArrowLeft');
    await expectFocusedMenuItemText(page, 'Word Wrap');
    await expect(page.locator(selectors.visibleMenus)).toHaveCount(1);

    await page.keyboard.press('Escape');
    await expect(page.locator(selectors.visibleMenus)).toHaveCount(0);
    await expect(page.locator(selectors.topLevelItem(2))).toBeFocused();
  });

  test('9) Disabled top-level items are focusable and non-activating', async ({ page }) => {
    await page.evaluate(async () => {
      const app = document.getElementById('app');
      if (!app) {
        throw new Error('app not found');
      }

      app.innerHTML = '';
      const { MenuBar } = await import('/src/menuBar.ts');
      new MenuBar({
        mount: app,
        label: 'Test menu',
        items: [
          {
            id: 'enabled',
            label: 'Enabled',
            menu: {
              id: 'enabled-menu',
              label: 'Enabled',
              items: [{ type: 'item', id: 'one', label: 'One' }],
            },
          },
          {
            id: 'disabled',
            label: 'Disabled',
            enabled: false,
            menu: {
              id: 'disabled-menu',
              label: 'Disabled',
              items: [{ type: 'item', id: 'two', label: 'Two' }],
            },
          },
        ],
      });
    });

    await page.waitForSelector(selectors.topLevelItem(1));

    await focusIntoMenubar(page);
    await page.keyboard.press('ArrowRight');
    await expect(page.locator(selectors.topLevelItem(1))).toBeFocused();
    await expect(page.locator(selectors.topLevelItem(1))).toHaveAttribute('aria-disabled', 'true');

    await page.keyboard.press('Enter');
    await expect(page.locator(selectors.visibleMenus)).toHaveCount(0);
  });

  test('10/12) Focus never gets lost during complex navigation', async ({ page }) => {
    await focusIntoMenubar(page);
    await openRootMenuFromFocusedBarItem(page);

    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowUp');
    await page.keyboard.press('Home');
    await page.keyboard.press('End');
    await page.keyboard.press('ArrowLeft');
    await page.keyboard.press('Escape');

    const activeTag = await page.evaluate(() => {
      return document.activeElement ? document.activeElement.tagName : '';
    });

    expect(activeTag).not.toBe('BODY');
  });

  test('11) Orientation awareness: Left/Right on menubar, Up/Down in menu', async ({ page }) => {
    await focusIntoMenubar(page);

    await page.keyboard.press('ArrowRight');
    await expect(page.locator(selectors.topLevelItem(1))).toBeFocused();

    await page.keyboard.press('ArrowLeft');
    await expect(page.locator(selectors.topLevelItem(0))).toBeFocused();

    await openRootMenuFromFocusedBarItem(page);
    await expectFocusedMenuItemText(page, 'New File');

    await page.keyboard.press('ArrowDown');
    await expectFocusedMenuItemText(page, 'New Window');

    await page.keyboard.press('ArrowUp');
    await expectFocusedMenuItemText(page, 'New File');
  });
});
