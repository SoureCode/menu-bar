import { expect, type Page } from '@playwright/test';

export const selectors = {
  menubar: '.menu-bar',
  topLevelItems: '.menu-bar > .menu-bar-item > .menu-bar-item-button',
  topLevelItem(index: number): string {
    return `.menu-bar > .menu-bar-item:nth-of-type(${index + 1}) > .menu-bar-item-button`;
  },
  focusedMenuItem: '.menu-item:focus',
  visibleMenus: '.menu:not([hidden])',
  visibleMenuItems: '.menu:not([hidden]) > .menu-list > .menu-item',
};

export async function focusIntoMenubar(page: Page): Promise<void> {
  await page.keyboard.press('Tab');
}

export async function openRootMenuFromFocusedBarItem(page: Page): Promise<void> {
  await page.keyboard.press('ArrowDown');
}

export async function expectFocusedMenuItemText(page: Page, text: string): Promise<void> {
  await expect(page.locator(selectors.focusedMenuItem)).toContainText(text);
}

export async function attachSelectCapture(page: Page): Promise<void> {
  await page.evaluate(() => {
    const root = document.querySelector('.menu-bar-root');
    if (!root) {
      throw new Error('menu bar root not found');
    }

    (window as unknown as { __selected: string[] }).__selected = [];
    root.addEventListener('menu-bar:select', (event) => {
      const customEvent = event as CustomEvent<{ itemId: string }>;
      (window as unknown as { __selected: string[] }).__selected.push(customEvent.detail.itemId);
    });
  });
}

export async function getCapturedSelections(page: Page): Promise<string[]> {
  return await page.evaluate(() => {
    return (window as unknown as { __selected: string[] }).__selected.slice();
  });
}
