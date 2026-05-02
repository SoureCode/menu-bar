import { describe, expect, test } from 'vitest';
import { MenuBar } from '../../src/menuBar.js';

const model = {
  items: [
    {
      id: 'file-item',
      menu: {
        id: 'file',
        label: 'File',
        items: [
          { id: 'new', label: 'New' },
          { type: 'divider' },
          {
            id: 'recent',
            label: 'Open Recent',
            items: [
              { id: 'project-a', label: 'Project A' },
            ],
          },
          { id: 'disabled-item', label: 'Disabled', disabled: true },
        ],
      },
    },
    {
      id: 'edit-item',
      menu: {
        id: 'edit',
        label: 'Edit',
        items: [
          { id: 'copy', label: 'Copy' },
        ],
      },
    },
  ],
};

function getTopLevelButton(mount: HTMLElement, index: number): HTMLButtonElement {
  const button = mount.querySelector<HTMLButtonElement>(`.menu-bar > .menu-bar-item:nth-of-type(${index + 1}) > .menu-bar-item-button`);
  if (!button) {
    throw new Error('menu button not found');
  }

  return button;
}

function getMenuItemByText(mount: HTMLElement, text: string): HTMLElement {
  const item = Array.from(mount.querySelectorAll<HTMLElement>('.menu-item')).find((node) => {
    return node.textContent?.includes(text) === true;
  });
  if (!item) {
    throw new Error('menu item not found');
  }

  return item;
}

describe('MenuBar', () => {
  test('opens menu on click', () => {
    const mount = document.createElement('div');
    const bar = new MenuBar(mount, { items: model.items });

    const button = getTopLevelButton(mount, 0);
    button.click();

    const menu = mount.querySelector('.menu-bar > .menu-bar-item:nth-of-type(1) > .menu:not([hidden])');
    expect(menu).not.toBeNull();

    bar.destroy();
  });

  test('emits select event and closes on item click', () => {
    const mount = document.createElement('div');
    const bar = new MenuBar(mount, { items: model.items });

    const events: string[] = [];
    bar.element.addEventListener('menu-bar:select', (event) => {
      const custom = event as CustomEvent<{ itemId: string }>;
      events.push(custom.detail.itemId);
    });

    const button = getTopLevelButton(mount, 0);
    button.click();

    const item = getMenuItemByText(mount, 'New');
    item.click();

    expect(events).toEqual(['new']);
    expect(mount.querySelector('.menu:not([hidden])')).toBeNull();

    bar.destroy();
  });

  test('does not select disabled items', () => {
    const mount = document.createElement('div');
    const bar = new MenuBar(mount, { items: model.items });

    let selected = false;
    bar.element.addEventListener('menu-bar:select', () => {
      selected = true;
    });

    const button = getTopLevelButton(mount, 0);
    button.click();

    const item = getMenuItemByText(mount, 'Disabled');
    item.click();

    expect(selected).toBe(false);

    bar.destroy();
  });

  test('opens submenu path', () => {
    const mount = document.createElement('div');
    const bar = new MenuBar(mount, { items: model.items });

    const button = getTopLevelButton(mount, 0);
    button.click();

    const submenu = getMenuItemByText(mount, 'Open Recent');
    submenu.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }));

    const nested = getMenuItemByText(mount, 'Project A');
    expect(nested).not.toBeNull();

    bar.destroy();
  });
});
