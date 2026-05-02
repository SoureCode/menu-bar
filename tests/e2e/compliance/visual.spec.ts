import { expect, test } from '@playwright/test';
import { focusIntoMenubar, openRootMenuFromFocusedBarItem, selectors } from '../helpers/menuBarHarness';

test.describe('Compliance 8: Visual Requirements', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('8.1 Active/focused item has visible indicator', async ({ page }) => {
    await focusIntoMenubar(page);
    await openRootMenuFromFocusedBarItem(page);

    const focused = page.locator('.menu-item:focus');
    const bg = await focused.evaluate((el) => {
      return getComputedStyle(el).backgroundColor;
    });

    expect(bg).not.toBe('rgba(0, 0, 0, 0)');
    expect(bg).not.toBe('transparent');
  });

  test('8.2 Focus visible in high contrast mode (forced-colors outline rule exists)', async ({ page }) => {
    const hasRule = await page.evaluate(() => {
      for (const sheet of document.styleSheets) {
        try {
          for (const rule of sheet.cssRules) {
            if (rule instanceof CSSMediaRule && rule.conditionText?.includes('forced-colors')) {
              return true;
            }
          }
        } catch {
          continue;
        }
      }

      return false;
    });

    expect(hasRule).toBe(true);
  });

  test('8.3 Checked state visually indicated — checkbox', async ({ page }) => {
    await focusIntoMenubar(page);
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowDown');

    const checkbox = page.locator('[role="menuitemcheckbox"][aria-checked="true"]').first();
    const before = await checkbox.evaluate((el) => {
      return getComputedStyle(el, '::before').content;
    });

    expect(before).toContain('✓');
  });

  test('8.4 Disabled items visually distinguishable', async ({ page }) => {
    await page.locator(selectors.topLevelItem(0)).click();

    const submenuTrigger = page.locator('.menu-item', { hasText: 'Open Recent' });
    await submenuTrigger.hover();

    const disabledItem = page.locator('.menu-item[aria-disabled="true"]').first();
    const opacity = await disabledItem.evaluate((el) => {
      return getComputedStyle(el).opacity;
    });

    expect(parseFloat(opacity)).toBeLessThan(1);
  });

  test('8.5 Submenu presence indicated (arrow)', async ({ page }) => {
    await page.locator(selectors.topLevelItem(0)).click();

    const indicator = page.locator('.menu-submenu-indicator').first();
    await expect(indicator).toBeVisible();

    const text = await indicator.textContent();
    expect(text === '›' || text === '‹').toBeTruthy();
  });

  test('8.6 Open direction indicated (indicator flips when near right edge)', async ({ page }) => {
    await page.setViewportSize({width: 400, height: 600});
    await page.locator(selectors.topLevelItem(0)).click();

    const submenuTrigger = page.locator('.menu:not([hidden]) > .menu-list > .menu-item', { hasText: 'Open Recent' });
    await submenuTrigger.hover();
    await expect(page.locator(selectors.visibleMenus)).toHaveCount(2);

    const indicator = submenuTrigger.locator('> .menu-submenu-indicator');
    const text = await indicator.textContent();
    expect(text).toBe('‹');
  });
});
