import type {MenuBarItemConfig} from './types/menuBarItemConfig.js';
import {renderMenuIcon} from './view/renderMenuIcon.js';
import {renderMenuLabel} from './view/renderMenuLabel.js';
import {Menu} from './menu.js';
import {positionDropdown} from "./utils/positionDropdown";

export class MenuBarItem {
    private element!: HTMLDivElement;
    private buttonElement!: HTMLButtonElement;
    private menu?: Menu;

    public constructor(private readonly config: MenuBarItemConfig) {
        this.render();
    }

    public destroy(): void {
        this.menu?.destroy();

        this.element.remove();
        this.buttonElement.remove();
    }

    public getElement(): HTMLDivElement {
        return this.element;
    }

    private setActive(active: boolean): void {
        this.buttonElement.setAttribute('aria-expanded', active ? 'true' : 'false');
        this.buttonElement.classList.toggle('active', active);
    }

    public open(): void {
        if(this.menu) {
            positionDropdown(this.menu.getElement(), this.buttonElement, false);
            this.menu.open();
            this.setActive(true);
        }
    }

    public openToLast(): void {
        if(this.menu) {
            positionDropdown(this.menu.getElement(), this.buttonElement, false);
            this.menu.openToLast();
            this.setActive(true);
        }
    }

    public close(): void {
        if(this.menu) {
            this.menu.close();
            this.setActive(false);
        }
    }

    public getMenu(): Menu | undefined {
        return this.menu;
    }

    public getLabel(): string {
        return this.config.label;
    }

    public setTabIndex(tabIndex: number): void {
        this.buttonElement.tabIndex = tabIndex;
    }

    public focus(): void {
        this.buttonElement.focus();
    }

    public isDisabled(): boolean {
        return this.config.enabled === false;
    }

    private render(): void {
        this.element = document.createElement('div');
        this.element.className = 'menu-bar-item';
        this.element.setAttribute('role', 'none');

        this.buttonElement = document.createElement('button');
        this.buttonElement.type = 'button';
        this.buttonElement.className = 'menu-bar-item-button';
        this.buttonElement.setAttribute('role', 'menuitem');
        this.buttonElement.tabIndex = -1;

        if (this.config.enabled === false) {
            this.buttonElement.setAttribute('aria-disabled', 'true');
        }

        if (this.config.icon) {
            this.buttonElement.appendChild(renderMenuIcon(this.config.icon));
        }

        this.buttonElement.appendChild(renderMenuLabel(this.config.label));
        this.element.appendChild(this.buttonElement);

        if (this.config.menu) {
            this.menu = new Menu(this.config.menu);
            this.buttonElement.setAttribute('aria-haspopup', 'true');
            this.buttonElement.setAttribute('aria-expanded', 'false');
            this.buttonElement.setAttribute('aria-controls', this.menu.getListId());
            this.element.appendChild(this.menu.getElement());
        }
    }
}
