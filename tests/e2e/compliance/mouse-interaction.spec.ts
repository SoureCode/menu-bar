import { expect, test } from '@playwright/test';
import { selectors } from '../helpers/menuBarHarness';

test.describe('Compliance 6: Mouse Interaction', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('6.1 Click menubar item opens its menu', async ({ page }) => {
    await page.locator(selectors.topLevelItem(0)).click();
    await expect(page.locator(selectors.visibleMenus)).toHaveCount(1);
  });

  test('6.2 Click active menubar item closes its menu', async ({ page }) => {
    await page.locator(selectors.topLevelItem(0)).click();
    await expect(page.locator(selectors.visibleMenus)).toHaveCount(1);

    await page.locator(selectors.topLevelItem(0)).click();
    await expect(page.locator(selectors.visibleMenus)).toHaveCount(0);
  });

  test('6.3 Click menu item with submenu opens submenu', async ({ page }) => {
    await page.locator(selectors.topLevelItem(0)).click();

    const submenuTrigger = page.locator('.menu-item', { hasText: 'Open Recent' });
    await submenuTrigger.click();

    await expect(page.locator(selectors.visibleMenus)).toHaveCount(2);
  });

  test('6.4 Click menu item without submenu closes menu tree', async ({ page }) => {
    await page.locator(selectors.topLevelItem(0)).click();

    const item = page.locator('.menu-item', { hasText: 'New File' });
    await item.click();

    await expect(page.locator(selectors.visibleMenus)).toHaveCount(0);
  });

  test('6.5 Click outside menu system closes all menus', async ({ page }) => {
    await page.locator(selectors.topLevelItem(0)).click();
    await expect(page.locator(selectors.visibleMenus)).toHaveCount(1);

    await page.locator('body').click({position: {x: 5, y: 5}});
    await expect(page.locator(selectors.visibleMenus)).toHaveCount(0);
  });

  test('6.6 Hover menubar item while menu open switches menu', async ({ page }) => {
    await page.locator(selectors.topLevelItem(0)).click();
    await expect(page.locator(selectors.visibleMenus)).toHaveCount(1);

    await page.locator(selectors.topLevelItem(1)).hover();
    await expect(page.locator(selectors.visibleMenus)).toHaveCount(1);

    const menuList = page.locator('.menu:not([hidden]) .menu-list').first();
    await expect(menuList).toHaveAttribute('aria-label', 'Edit');
  });

  test('6.7 Hover menu item with submenu opens submenu', async ({ page }) => {
    await page.locator(selectors.topLevelItem(0)).click();

    const submenuTrigger = page.locator('.menu-item', { hasText: 'Open Recent' });
    await submenuTrigger.hover();

    await expect(page.locator(selectors.visibleMenus)).toHaveCount(2);
  });

  test('6.8 Hover menu item without submenu closes sibling submenus', async ({ page }) => {
    await page.locator(selectors.topLevelItem(0)).click();

    const submenuTrigger = page.locator('.menu-item', { hasText: 'Open Recent' });
    await submenuTrigger.hover();
    await expect(page.locator(selectors.visibleMenus)).toHaveCount(2);

    const otherItem = page.locator('.menu:not([hidden]) > .menu-list > .menu-item', { hasText: 'New File' });
    await otherItem.hover();
    await expect(page.locator(selectors.visibleMenus)).toHaveCount(1);
  });

  test('6.9 Click disabled item does nothing', async ({ page }) => {
    await page.locator(selectors.topLevelItem(0)).click();
    await expect(page.locator(selectors.visibleMenus)).toHaveCount(1);

    const submenuTrigger = page.locator('.menu:not([hidden]) > .menu-list > .menu-item', { hasText: 'Open Recent' });
    await submenuTrigger.hover();
    await expect(page.locator(selectors.visibleMenus)).toHaveCount(2);

    const disabledItem = page.locator('.menu-item[aria-disabled="true"]', { hasText: 'Project B' });
    await expect(disabledItem).toBeVisible();
    await disabledItem.click({force: true});

    await expect(page.locator(selectors.visibleMenus)).toHaveCount(2);
  });

  test('6.10 Hover disabled item does nothing', async ({ page }) => {
    await page.locator(selectors.topLevelItem(0)).click();

    const submenuTrigger = page.locator('.menu-item', { hasText: 'Open Recent' });
    await submenuTrigger.hover();
    await expect(page.locator(selectors.visibleMenus)).toHaveCount(2);

    const disabledItem = page.locator('.menu-item[aria-disabled="true"]', { hasText: 'Project B' });
    await disabledItem.hover();

    await expect(page.locator(selectors.visibleMenus)).toHaveCount(2);
  });
});
