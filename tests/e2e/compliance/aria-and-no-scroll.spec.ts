import { expect, test } from '@playwright/test';
import {
  expectFocusedMenuItemText,
  focusIntoMenubar,
  openRootMenuFromFocusedBarItem,
  selectors,
} from '../helpers/menuBarHarness';

test.describe('Compliance: ARIA State and Predictable Key Behavior', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('ARIA roles, labels, haspopup/expanded/controls are synced', async ({ page }) => {
    await expect(page.locator(selectors.menubar)).toHaveAttribute('role', 'menubar');
    await expect(page.locator(selectors.menubar)).toHaveAttribute('aria-label', 'Application menu');

    const fileMenuButton = page.locator(selectors.topLevelItem(0));
    await expect(fileMenuButton).toHaveAttribute('role', 'menuitem');
    await expect(fileMenuButton).toHaveAttribute('aria-haspopup', 'true');
    await expect(fileMenuButton).toHaveAttribute('aria-expanded', 'false');

    const controlsId = await fileMenuButton.getAttribute('aria-controls');
    expect(controlsId).toBeTruthy();

    await focusIntoMenubar(page);
    await openRootMenuFromFocusedBarItem(page);

    await expect(fileMenuButton).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator(`#${controlsId}`)).toHaveAttribute('role', 'menu');
    await expect(page.locator(`#${controlsId}`)).toHaveAttribute('aria-label', 'File');

    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    await expectFocusedMenuItemText(page, 'Open Recent');

    const submenuTrigger = page.locator('.menu-item', { hasText: 'Open Recent' });
    await expect(submenuTrigger).toHaveAttribute('aria-haspopup', 'true');
    await expect(submenuTrigger).toHaveAttribute('aria-expanded', 'false');

    const submenuControlsId = await submenuTrigger.getAttribute('aria-controls');
    expect(submenuControlsId).toBeTruthy();

    await page.keyboard.press('ArrowRight');
    await expect(submenuTrigger).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator(`#${submenuControlsId}`)).toHaveAttribute('role', 'menu');
  });

  test('Key navigation does not scroll page unexpectedly', async ({ page }) => {
    await focusIntoMenubar(page);
    const before = await page.evaluate(() => {
      return window.scrollY;
    });
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowLeft');
    await page.keyboard.press('Home');
    await page.keyboard.press('End');
    await openRootMenuFromFocusedBarItem(page);
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowUp');

    const after = await page.evaluate(() => {
      return window.scrollY;
    });

    expect(after).toBe(before);
  });
});
