import type {MenuActionItemConfig} from './types/menuActionItemConfig.js';
import type {MenuItemInterface} from './menuItemInterface.js';
import {getItemRole} from './utils/getItemRole.js';
import {renderMenuIcon} from './view/renderMenuIcon.js';
import {renderMenuLabel} from './view/renderMenuLabel.js';
import {Menu} from './menu.js';
import {positionDropdown} from "./utils/positionDropdown";

export class MenuActionItem implements MenuItemInterface {
    private element!: HTMLLIElement;
    private menu?: Menu;

    public constructor(private readonly config: MenuActionItemConfig) {
        this.render();
        this.bind();
    }

    public destroy(): void {
        this.element.removeEventListener('click', this.handleClick);
        this.element.remove();
        this.menu?.destroy();
    }

    public getElement(): HTMLLIElement {
        return this.element;
    }

    public setActive(active: boolean): void {
        this.element.classList.toggle('active', active);
    }

    public openMenu(): Menu | undefined {
        if (!this.menu) {
            return undefined;
        }

        this.menu.open();
        this.element.setAttribute('aria-expanded', 'true');

        const {flippedX} = positionDropdown(this.menu.getElement(), this.element, true);
        const indicator = this.element.querySelector('.menu-submenu-indicator');

        if (indicator) {
            indicator.textContent = flippedX ? '‹' : '›';
        }

        return this.menu;
    }

    public closeMenu(): void {
        if(this.menu) {
            this.menu.close();
        }

        this.element.setAttribute('aria-expanded', 'false');
    }

    public activate(): void {
        if (this.config.radioGroup) {
            const group = this.element.parentElement;

            if (group) {
                group.querySelectorAll('[role="menuitemradio"]').forEach((sibling) => {
                    sibling.setAttribute('aria-checked', 'false');
                });
            }

            this.element.setAttribute('aria-checked', 'true');
            return;
        }

        if (this.config.checked !== undefined) {
            const checked = this.element.getAttribute('aria-checked') === 'true';
            this.element.setAttribute('aria-checked', checked ? 'false' : 'true');
            return;
        }

        this.element.click();
    }

    public shouldClose(menuDefault?: boolean): boolean {
        if (this.config.closeOnSelect !== undefined) {
            return this.config.closeOnSelect;
        }

        if (menuDefault !== undefined) {
            return menuDefault;
        }

        if (this.config.radioGroup || this.config.checked !== undefined) {
            return false;
        }

        return true;
    }

    public isDisabled(): boolean {
        return this.config.disabled === true;
    }

    public getLabel(): string {
        return this.config.label;
    }

    public getMenu(): Menu | undefined {
        return this.menu;
    }

    private bind(): void {
        this.element.addEventListener('click', this.handleClick);
    }

    private handleClick = (): void => {
        if (this.config.disabled) {
            return;
        }

        if (this.config.radioGroup) {
            const group = this.element.parentElement;

            if (group) {
                group.querySelectorAll('[role="menuitemradio"]').forEach((sibling) => {
                    sibling.setAttribute('aria-checked', 'false');
                });
            }

            this.element.setAttribute('aria-checked', 'true');
            return;
        }

        if (this.config.checked !== undefined) {
            const checked = this.element.getAttribute('aria-checked') === 'true';
            this.element.setAttribute('aria-checked', checked ? 'false' : 'true');
        }
    };

    private render(): void {
        this.element = document.createElement('li');
        this.element.className = 'menu-item';
        this.element.setAttribute('role', getItemRole(this.config));
        this.element.tabIndex = -1;

        if (this.config.disabled) {
            this.element.setAttribute('aria-disabled', 'true');
        }

        if (this.config.radioGroup || this.config.checked !== undefined) {
            this.element.setAttribute('aria-checked', this.config.checked ? 'true' : 'false');
        }

        if (this.config.icon) {
            this.element.appendChild(renderMenuIcon(this.config.icon));
        }

        this.element.appendChild(renderMenuLabel(this.config.label));

        if (this.config.shortcut) {
            const shortcut = document.createElement('span');
            shortcut.className = 'menu-shortcut';
            shortcut.textContent = this.config.shortcut;
            this.element.appendChild(shortcut);
        }

        if (this.config.items && this.config.items.length > 0) {
            const indicator = document.createElement('span');
            indicator.className = 'menu-submenu-indicator';
            indicator.setAttribute('aria-hidden', 'true');
            indicator.textContent = '›';
            this.element.appendChild(indicator);
            this.element.setAttribute('aria-haspopup', 'true');
            this.element.setAttribute('aria-expanded', 'false');

            this.menu = new Menu({
                id: this.config.id,
                label: this.config.label,
                items: this.config.items,
            });
            this.element.setAttribute('aria-controls', this.menu.getListId());
            this.element.appendChild(this.menu.getElement());
        }
    }
}
