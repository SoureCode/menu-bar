import type {MenuConfig} from './types/menuConfig.js';
import type {MenuItemConfig} from './types/menuItemConfig.js';
import {isMenuActionItemConfig} from './utils/isMenuActionItemConfig.js';
import {MenuActionItem} from './menuActionItem.js';
import {MenuDividerItem} from './menuDividerItem.js';
import type {MenuItemInterface} from './menuItemInterface.js';

export class Menu {
    private static nextListId = 0;

    private element!: HTMLDivElement;
    private list!: HTMLUListElement;
    private items!: MenuItemInterface[];
    private activeIndex: number | null = null;
    private keyboardClick = false;

    public constructor(private readonly config: MenuConfig) {
        this.render();
        this.bind();
    }

    public destroy(): void {
        this.list.removeEventListener('click', this.handleClick);
        this.list.removeEventListener('mouseover', this.handleMouseOver);
        this.list.removeEventListener('keydown', this.handleKeydown);

        this.items.forEach((item) => {
            item.destroy();
        });

        this.element.remove();
        this.list.remove();
    }

    public getElement(): HTMLDivElement {
        return this.element;
    }

    public open(): void {
        this.element.hidden = false;

        const actionItems = this.getActionItems();
        const first = actionItems[0];

        if (first) {
            first.getElement().tabIndex = 0;
            first.getElement().focus();
            this.activeIndex = 0;
            first.setActive(true);
        }
    }

    public openToLast(): void {
        this.element.hidden = false;

        const actionItems = this.getActionItems();
        const last = actionItems[actionItems.length - 1];

        if (last) {
            last.getElement().tabIndex = 0;
            last.getElement().focus();
            this.activeIndex = actionItems.length - 1;
            last.setActive(true);
        }
    }

    public isOpen(): boolean {
        return !this.element.hidden;
    }

    public getListId(): string {
        return this.list.id;
    }

    private setActiveIndex(index: number | null): void {
        const actionItems = this.getActionItems();

        if (this.activeIndex !== null) {
            const previous = actionItems[this.activeIndex];
            previous?.setActive(false);
            previous?.closeMenu();
        }

        this.activeIndex = index;

        if (this.activeIndex !== null) {
            actionItems[this.activeIndex]?.setActive(true);
        }
    }

    private bind(): void {
        this.list.addEventListener('click', this.handleClick);
        this.list.addEventListener('mouseover', this.handleMouseOver);
        this.list.addEventListener('keydown', this.handleKeydown);
    }

    private render(): void {
        this.element = document.createElement('div');
        this.element.className = 'menu';
        this.element.setAttribute('role', 'presentation');
        this.element.hidden = true;

        this.list = document.createElement('ul');
        this.list.className = 'menu-list';
        Menu.nextListId += 1;
        this.list.id = `menu-${this.config.id}-${Menu.nextListId}`;
        this.list.setAttribute('role', 'menu');
        this.list.setAttribute('aria-label', this.config.label);
        this.list.setAttribute('aria-orientation', 'vertical');

        this.element.appendChild(this.list);

        this.items = [];
        let currentGroup: {name: string; element: HTMLUListElement} | null = null;

        for (const itemConfig of this.config.items) {
            const instance = this.createItem(itemConfig);
            const radioGroup = isMenuActionItemConfig(itemConfig) ? itemConfig.radioGroup : undefined;

            if (radioGroup) {
                if (!currentGroup || currentGroup.name !== radioGroup) {
                    const wrapper = document.createElement('li');
                    wrapper.setAttribute('role', 'none');

                    currentGroup = {
                        name: radioGroup,
                        element: document.createElement('ul'),
                    };
                    currentGroup.element.setAttribute('role', 'group');
                    currentGroup.element.setAttribute('aria-label', radioGroup);

                    wrapper.appendChild(currentGroup.element);
                    this.list.appendChild(wrapper);
                }

                currentGroup.element.appendChild(instance.getElement());
            } else {
                currentGroup = null;
                this.list.appendChild(instance.getElement());
            }

            this.items.push(instance);
        }
    }

    private handleClick = (event: Event): void => {
        if (this.keyboardClick) {
            return;
        }

        const item = this.resolveOwnItem(event);

        if (!item || item.isDisabled()) {
            event.stopPropagation();
            return;
        }

        if (item.getMenu()) {
            event.stopPropagation();
            this.setActiveIndex(null);
            item.openMenu();
            return;
        }

        if (!item.shouldClose(this.config.closeOnSelect)) {
            event.stopPropagation();
        }
    };

    private handleMouseOver = (event: Event): void => {
        const item = this.resolveOwnItem(event);

        if (!item || item.isDisabled()) {
            return;
        }

        const actionItems = this.getActionItems();
        const index = actionItems.indexOf(item);

        if (index === this.activeIndex) {
            return;
        }

        this.setActiveIndex(index);

        if (item.getMenu()) {
            item.openMenu();
        }
    };

    private handleKeydown = (event: KeyboardEvent): void => {
        const item = this.resolveOwnItem(event);

        if (!item) {
            return;
        }

        const actionItems = this.getActionItems();
        const index = actionItems.indexOf(item);

        if (event.key === 'ArrowDown') {
            event.preventDefault();
            event.stopPropagation();
            const next = (index + 1) % actionItems.length;
            this.focusItem(next);
            return;
        }

        if (event.key === 'ArrowUp') {
            event.preventDefault();
            event.stopPropagation();
            const prev = (index - 1 + actionItems.length) % actionItems.length;
            this.focusItem(prev);
            return;
        }

        if (event.key === 'Home') {
            event.preventDefault();
            event.stopPropagation();
            this.focusItem(0);
            return;
        }

        if (event.key === 'End') {
            event.preventDefault();
            event.stopPropagation();
            this.focusItem(actionItems.length - 1);
            return;
        }

        if (event.key === 'ArrowRight') {
            if (item.getMenu() && !item.isDisabled()) {
                event.preventDefault();
                event.stopPropagation();
                item.openMenu();
            }
            return;
        }

        if (event.key === 'Escape') {
            event.preventDefault();

            if (this.isSubmenu()) {
                event.stopPropagation();
                this.close();
                this.focusParentTrigger();
            }

            return;
        }

        if (event.key === 'ArrowLeft') {
            event.preventDefault();

            if (this.isSubmenu()) {
                event.stopPropagation();
                this.close();
                this.focusParentTrigger();
            }

            return;
        }

        if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            event.stopPropagation();

            if (item.isDisabled()) {
                return;
            }

            if (item.getMenu()) {
                item.openMenu();
                return;
            }

            if (event.key === ' ') {
                item.activate();
            } else {
                this.keyboardClick = true;
                item.getElement().click();
                this.keyboardClick = false;
            }

            return;
        }

        if (event.key.length === 1 && !event.ctrlKey && !event.altKey && !event.metaKey) {
            event.stopPropagation();
            const char = event.key.toLocaleLowerCase();

            for (let offset = 1; offset <= actionItems.length; offset += 1) {
                const candidate = actionItems[(index + offset) % actionItems.length];
                const label = candidate.getLabel().trim().toLocaleLowerCase();

                if (label.startsWith(char)) {
                    this.focusItem((index + offset) % actionItems.length);
                    break;
                }
            }
        }
    };

    private isSubmenu(): boolean {
        return this.element.closest('.menu-item') !== null;
    }

    private focusParentTrigger(): void {
        const trigger = this.element.closest<HTMLElement>('.menu-item');

        if (trigger) {
            trigger.focus();
            return;
        }

        const barButton = this.element.closest<HTMLElement>('.menu-bar-item')
            ?.querySelector<HTMLElement>('.menu-bar-item-button');

        if (barButton) {
            barButton.focus();
        }
    }

    private focusItem(index: number): void {
        const actionItems = this.getActionItems();
        const item = actionItems[index];

        if (!item) {
            return;
        }

        actionItems.forEach((it, i) => {
            it.getElement().tabIndex = i === index ? 0 : -1;
        });

        item.getElement().focus();
        this.setActiveIndex(index);
    }

    private resolveOwnItem(event: Event): MenuActionItem | undefined {
        const target = event.target;

        if (!(target instanceof HTMLElement)) {
            return undefined;
        }

        const node = target.closest<HTMLElement>('.menu-item');

        if (!node) {
            return undefined;
        }

        if (!this.list.contains(node) || node.closest('.menu-list') !== this.list) {
            return undefined;
        }

        return this.getActionItems().find((item) => {
            return item.getElement() === node;
        });
    }

    private getActionItems(): MenuActionItem[] {
        return this.items.filter((item): item is MenuActionItem => {
            return item instanceof MenuActionItem;
        });
    }

    private createItem(item: MenuItemConfig): MenuItemInterface {
        if (isMenuActionItemConfig(item)) {
            const config = item.closeOnSelect === undefined && this.config.closeOnSelect !== undefined
                ? {...item, closeOnSelect: this.config.closeOnSelect}
                : item;

            return new MenuActionItem(config);
        }

        return new MenuDividerItem();
    }

    public close() {
        this.element.hidden = true;
        this.setActiveIndex(null);

        this.getActionItems().forEach((item) => {
            item.getElement().tabIndex = -1;
        });
    }
}
