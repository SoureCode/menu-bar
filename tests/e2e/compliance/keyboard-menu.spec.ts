import { expect, test } from '@playwright/test';
import { expectFocusedMenuItemText, focusIntoMenubar, openRootMenuFromFocusedBarItem, selectors } from '../helpers/menuBarHarness';

test.describe('Compliance 4: Keyboard — Menu / Submenu Level', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('4.1 Enter on item with submenu opens it, focus first', async ({ page }) => {
    await focusIntoMenubar(page);
    await openRootMenuFromFocusedBarItem(page);

    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    await expectFocusedMenuItemText(page, 'Open Recent');

    await page.keyboard.press('Enter');
    await expect(page.locator(selectors.visibleMenus)).toHaveCount(2);
    await expectFocusedMenuItemText(page, 'Project A');
  });

  test('4.2 Enter on item without submenu activates and closes tree', async ({ page }) => {
    await focusIntoMenubar(page);
    await openRootMenuFromFocusedBarItem(page);

    await page.keyboard.press('Enter');
    await expect(page.locator(selectors.visibleMenus)).toHaveCount(0);
  });

  test('4.3 Enter on menuitemcheckbox toggles and closes', async ({ page }) => {
    await focusIntoMenubar(page);
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowDown');

    await expectFocusedMenuItemText(page, 'Word Wrap');

    const checkbox = page.locator('[role="menuitemcheckbox"]', { hasText: 'Word Wrap' });
    const before = await checkbox.getAttribute('aria-checked');

    await page.keyboard.press('Enter');

    await expect(page.locator(selectors.visibleMenus)).toHaveCount(0);

    const after = await checkbox.getAttribute('aria-checked');
    expect(after).not.toBe(before);
  });

  test('4.4 Enter on menuitemradio checks and unchecks siblings', async ({ page }) => {
    await focusIntoMenubar(page);
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowDown');

    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    await expectFocusedMenuItemText(page, 'Light');

    await page.keyboard.press('Enter');

    const lightRadio = page.locator('[role="menuitemradio"]', { hasText: 'Light' });
    const darkRadio = page.locator('[role="menuitemradio"]', { hasText: 'Dark' });

    await expect(lightRadio).toHaveAttribute('aria-checked', 'true');
    await expect(darkRadio).toHaveAttribute('aria-checked', 'false');
  });

  test('4.5 Space on item with submenu opens it', async ({ page }) => {
    await focusIntoMenubar(page);
    await openRootMenuFromFocusedBarItem(page);

    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    await expectFocusedMenuItemText(page, 'Open Recent');

    await page.keyboard.press(' ');
    await expect(page.locator(selectors.visibleMenus)).toHaveCount(2);
  });

  test('4.6 Space on item without submenu activates and closes', async ({ page }) => {
    await focusIntoMenubar(page);
    await openRootMenuFromFocusedBarItem(page);

    await page.keyboard.press(' ');
    await expect(page.locator(selectors.visibleMenus)).toHaveCount(0);
  });

  test('4.7 Space on menuitemcheckbox toggles (stays open by default)', async ({ page }) => {
    await focusIntoMenubar(page);
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowDown');

    await expectFocusedMenuItemText(page, 'Word Wrap');

    const checkbox = page.locator('[role="menuitemcheckbox"]', { hasText: 'Word Wrap' });
    const before = await checkbox.getAttribute('aria-checked');

    await page.keyboard.press(' ');

    const after = await checkbox.getAttribute('aria-checked');
    expect(after).not.toBe(before);
    await expect(page.locator(selectors.visibleMenus)).toHaveCount(1);
  });

  test('4.8 Space on menuitemradio checks (stays open by default)', async ({ page }) => {
    await focusIntoMenubar(page);
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowDown');

    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    await expectFocusedMenuItemText(page, 'Light');

    await page.keyboard.press(' ');

    const radio = page.locator('[role="menuitemradio"]', { hasText: 'Light' });
    await expect(radio).toHaveAttribute('aria-checked', 'true');
    await expect(page.locator(selectors.visibleMenus)).toHaveCount(1);
  });

  test('4.9 Down Arrow moves to next item (wraps)', async ({ page }) => {
    await focusIntoMenubar(page);
    await openRootMenuFromFocusedBarItem(page);

    await expectFocusedMenuItemText(page, 'New File');
    await page.keyboard.press('ArrowDown');
    await expectFocusedMenuItemText(page, 'New Window');

    await page.keyboard.press('End');
    await expectFocusedMenuItemText(page, 'Quit');
    await page.keyboard.press('ArrowDown');
    await expectFocusedMenuItemText(page, 'New File');
  });

  test('4.10 Up Arrow moves to previous item (wraps)', async ({ page }) => {
    await focusIntoMenubar(page);
    await openRootMenuFromFocusedBarItem(page);

    await expectFocusedMenuItemText(page, 'New File');
    await page.keyboard.press('ArrowUp');
    await expectFocusedMenuItemText(page, 'Quit');
  });

  test('4.11 Right Arrow on item with submenu opens it', async ({ page }) => {
    await focusIntoMenubar(page);
    await openRootMenuFromFocusedBarItem(page);

    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    await expectFocusedMenuItemText(page, 'Open Recent');

    await page.keyboard.press('ArrowRight');
    await expect(page.locator(selectors.visibleMenus)).toHaveCount(2);
    await expectFocusedMenuItemText(page, 'Project A');
  });

  test('4.12 Right Arrow on non-submenu item moves to next bar item menu', async ({ page }) => {
    await focusIntoMenubar(page);
    await openRootMenuFromFocusedBarItem(page);

    await page.keyboard.press('ArrowDown');
    await expectFocusedMenuItemText(page, 'New Window');

    await page.keyboard.press('ArrowRight');
    await expectFocusedMenuItemText(page, 'Undo');
  });

  test('4.13 Left Arrow in top-level menu moves to previous bar item menu', async ({ page }) => {
    await focusIntoMenubar(page);
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowDown');

    await expectFocusedMenuItemText(page, 'Undo');

    await page.keyboard.press('ArrowLeft');
    await expectFocusedMenuItemText(page, 'New File');
  });

  test('4.14 Left Arrow in nested submenu closes it, focus parent', async ({ page }) => {
    await focusIntoMenubar(page);
    await openRootMenuFromFocusedBarItem(page);

    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowRight');
    await expect(page.locator(selectors.visibleMenus)).toHaveCount(2);

    await page.keyboard.press('ArrowLeft');
    await expect(page.locator(selectors.visibleMenus)).toHaveCount(1);
    await expectFocusedMenuItemText(page, 'Open Recent');
  });

  test('4.15 Home moves focus to first item', async ({ page }) => {
    await focusIntoMenubar(page);
    await openRootMenuFromFocusedBarItem(page);

    await page.keyboard.press('End');
    await page.keyboard.press('Home');
    await expectFocusedMenuItemText(page, 'New File');
  });

  test('4.16 End moves focus to last item', async ({ page }) => {
    await focusIntoMenubar(page);
    await openRootMenuFromFocusedBarItem(page);

    await page.keyboard.press('End');
    await expectFocusedMenuItemText(page, 'Quit');
  });

  test('4.17 Escape in nested submenu closes it, focus parent', async ({ page }) => {
    await focusIntoMenubar(page);
    await openRootMenuFromFocusedBarItem(page);

    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowRight');
    await expect(page.locator(selectors.visibleMenus)).toHaveCount(2);

    await page.keyboard.press('Escape');
    await expect(page.locator(selectors.visibleMenus)).toHaveCount(1);
    await expectFocusedMenuItemText(page, 'Open Recent');
  });

  test('4.18 Escape in top-level menu closes it, focus bar item', async ({ page }) => {
    await focusIntoMenubar(page);
    await openRootMenuFromFocusedBarItem(page);

    await page.keyboard.press('Escape');
    await expect(page.locator(selectors.visibleMenus)).toHaveCount(0);
    await expect(page.locator(selectors.topLevelItem(0))).toBeFocused();
  });

  test('4.19 Character key moves to matching item (wraps)', async ({ page }) => {
    await focusIntoMenubar(page);
    await openRootMenuFromFocusedBarItem(page);

    await page.keyboard.press('q');
    await expectFocusedMenuItemText(page, 'Quit');

    await page.keyboard.press('n');
    await expectFocusedMenuItemText(page, 'New File');
  });

  test('4.20 Tab closes all menus, focus leaves system', async ({ page }) => {
    await page.evaluate(() => {
      const after = document.createElement('button');
      after.id = 'after-menu';
      after.textContent = 'after';
      document.body.appendChild(after);
    });

    await focusIntoMenubar(page);
    await openRootMenuFromFocusedBarItem(page);

    await page.keyboard.press('Tab');
    await expect(page.locator(selectors.visibleMenus)).toHaveCount(0);
    await expect(page.locator('#after-menu')).toBeFocused();
  });

  test('4.21 Shift+Tab closes all menus, focus leaves in reverse', async ({ page }) => {
    await focusIntoMenubar(page);
    await openRootMenuFromFocusedBarItem(page);

    await page.keyboard.press('Shift+Tab');
    await expect(page.locator(selectors.visibleMenus)).toHaveCount(0);
  });
});
