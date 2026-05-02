import {MenuBarItem} from './menuBarItem.js';
import './themes/menuBarTheme.scss';
import type {MenuBarConfig} from './types/menuBarConfig.js';

export class MenuBar {
    private element!: HTMLElement;
    private bar!: HTMLDivElement;
    private config: MenuBarConfig;
    private items: MenuBarItem[];
    private activeMenuIndex: number | null;

    public constructor(config: MenuBarConfig) {
        this.config = config;
        this.items = [];
        this.activeMenuIndex = null;

        this.render();
        this.bind();
    }

    public close(): void {
        if (this.activeMenuIndex === null) {
            return;
        }

        const activeItem = this.items[this.activeMenuIndex];

        activeItem?.close();
        activeItem?.setTabIndex(0);
        this.activeMenuIndex = null;
    }

    public destroy(): void {
        this.close();
        this.unbind();

        this.items.forEach((item) => {
            item.destroy();
        });

        this.element.remove();
    }

    private bind(): void {
        this.bar.addEventListener('click', this.handleBarClick);
        this.bar.addEventListener('mouseover', this.handleBarMouseOver);
        this.element.addEventListener('keydown', this.handleKeydown);
        document.addEventListener('pointerdown', this.handleDocumentPointerDown);
    }

    private unbind(): void {
        this.bar.removeEventListener('click', this.handleBarClick);
        this.bar.removeEventListener('mouseover', this.handleBarMouseOver);
        this.element.removeEventListener('keydown', this.handleKeydown);
        document.removeEventListener('pointerdown', this.handleDocumentPointerDown);
    }

    private openMenu(index: number): void {
        const barItem = this.items[index];

        if (!barItem || barItem.isDisabled()) {
            return;
        }

        const menu = barItem.getMenu();

        if (!menu) {
            return;
        }

        this.items[this.activeMenuIndex ?? -1]?.close();
        this.activeMenuIndex = index;

        barItem.setTabIndex(-1);
        barItem.open();
    }

    private openMenuToLast(index: number): void {
        const barItem = this.items[index];

        if (!barItem || barItem.isDisabled()) {
            return;
        }

        const menu = barItem.getMenu();

        if (!menu) {
            return;
        }

        this.items[this.activeMenuIndex ?? -1]?.close();
        this.activeMenuIndex = index;

        barItem.openToLast();
    }

    private findItemIndex(event: Event): number {
        const target = event.target;
        if (!(target instanceof HTMLElement)) {
            return -1;
        }

        const itemElement = target.closest<HTMLElement>('.menu-bar-item');
        if (!itemElement) {
            return -1;
        }

        return this.items.findIndex((item) => {
            return item.getElement() === itemElement;
        });
    }

    private handleBarClick = (event: Event): void => {
        const index = this.findItemIndex(event);
        if (index < 0) {
            return;
        }

        if (this.activeMenuIndex === index) {
            this.close();
            return;
        }

        this.openMenu(index);
    };

    private handleBarMouseOver = (event: Event): void => {
        if (this.activeMenuIndex === null) {
            return;
        }

        const index = this.findItemIndex(event);

        if (index < 0 || index === this.activeMenuIndex) {
            return;
        }

        this.openMenu(index);
    };

    private handleKeydown = (event: KeyboardEvent): void => {
        if (event.key === 'Tab') {
            this.close();
            return;
        }

        if (event.key === 'Escape' && this.activeMenuIndex !== null) {
            event.preventDefault();
            const index = this.activeMenuIndex;
            this.close();
            this.items[index]?.focus();
            return;
        }

        if (event.key === 'ArrowRight' && this.activeMenuIndex !== null) {
            event.preventDefault();
            const next = (this.activeMenuIndex + 1) % this.items.length;
            this.close();
            this.items[next].setTabIndex(0);
            this.items[this.activeMenuIndex]?.setTabIndex(-1);
            this.openMenu(next);
            return;
        }

        if (event.key === 'ArrowLeft' && this.activeMenuIndex !== null) {
            event.preventDefault();
            const prev = (this.activeMenuIndex - 1 + this.items.length) % this.items.length;
            this.close();
            this.items[prev].setTabIndex(0);
            this.items[this.activeMenuIndex]?.setTabIndex(-1);
            this.openMenu(prev);
            return;
        }

        const barIndex = this.getBarIndexFromEvent(event);

        if (barIndex >= 0) {
            this.handleBarKeydown(event, barIndex);
        }
    };

    private getBarIndexFromEvent(event: Event): number {
        const target = event.target;

        if (!(target instanceof HTMLElement)) {
            return -1;
        }

        const button = target.closest<HTMLElement>('.menu-bar-item-button');

        if (!button) {
            return -1;
        }

        return this.items.findIndex((item) => {
            return item.getElement().contains(button);
        });
    }

    private handleBarKeydown(event: KeyboardEvent, index: number): void {
        if (event.key === 'Enter' || event.key === ' ' || event.key === 'ArrowDown') {
            event.preventDefault();
            this.openMenu(index);
            return;
        }

        if (event.key === 'ArrowUp') {
            event.preventDefault();
            this.openMenuToLast(index);
            return;
        }

        if (event.key === 'ArrowRight') {
            event.preventDefault();
            const next = (index + 1) % this.items.length;
            this.items[next].setTabIndex(0);
            this.items[index].setTabIndex(-1);
            this.items[next].focus();

            if (this.activeMenuIndex !== null) {
                this.openMenu(next);
            }

            return;
        }

        if (event.key === 'ArrowLeft') {
            event.preventDefault();
            const prev = (index - 1 + this.items.length) % this.items.length;
            this.items[prev].setTabIndex(0);
            this.items[index].setTabIndex(-1);
            this.items[prev].focus();

            if (this.activeMenuIndex !== null) {
                this.openMenu(prev);
            }

            return;
        }

        if (event.key === 'Home') {
            event.preventDefault();
            this.items[0].setTabIndex(0);
            this.items[index].setTabIndex(-1);
            this.items[0].focus();
            return;
        }

        if (event.key === 'End') {
            event.preventDefault();
            const last = this.items.length - 1;
            this.items[last].setTabIndex(0);
            this.items[index].setTabIndex(-1);
            this.items[last].focus();
            return;
        }

        if (event.key === 'Escape') {
            if (this.activeMenuIndex !== null) {
                event.preventDefault();
                this.close();
                this.items[index].focus();
            }

            return;
        }

        if (event.key.length === 1 && !event.ctrlKey && !event.altKey && !event.metaKey) {
            const char = event.key.toLocaleLowerCase();

            for (let offset = 1; offset <= this.items.length; offset += 1) {
                const candidate = (index + offset) % this.items.length;
                const label = this.items[candidate].getLabel().trim().toLocaleLowerCase();

                if (label.startsWith(char)) {
                    this.items[candidate].setTabIndex(0);
                    this.items[index].setTabIndex(-1);
                    this.items[candidate].focus();
                    break;
                }
            }
        }
    }

    private handleDocumentPointerDown = (event: PointerEvent): void => {
        if (this.activeMenuIndex === null) {
            return;
        }

        const target = event.target;
        if (!(target instanceof Node)) {
            return;
        }

        if (!this.element.contains(target)) {
            this.close();
        }
    };

    private render() {
        this.element = document.createElement('div');
        this.element.className = 'menu-bar-root';

        this.bar = document.createElement('div');
        this.bar.className = 'menu-bar';
        this.bar.setAttribute('role', 'menubar');
        this.bar.setAttribute('aria-label', this.config.label);
        this.bar.setAttribute('aria-orientation', 'horizontal');

        if (this.config.className) {
            this.element.classList.add(this.config.className);
        }

        this.element.appendChild(this.bar);
        this.config.mount.appendChild(this.element);

        this.renderMenuBarItems();
    }

    private renderMenuBarItems(): void {
        this.items.forEach((item) => {
            item.destroy();
        });

        this.bar.innerHTML = '';

        this.items = this.config.items?.map((item, index) => {
            const menuConfig = item.menu && this.config.closeOnSelect !== undefined && item.menu.closeOnSelect === undefined
                ? {...item.menu, closeOnSelect: this.config.closeOnSelect}
                : item.menu;

            const instance = new MenuBarItem({...item, menu: menuConfig});

            if (index === 0) {
                instance.setTabIndex(0);
            }

            this.bar.appendChild(instance.getElement());

            return instance;
        }) ?? [];
    }
}
