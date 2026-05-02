import type {MenuItemInterface} from './menuItemInterface.js';

export class MenuDividerItem implements MenuItemInterface {
    private element!: HTMLLIElement;

    public constructor() {
        this.render();
    }

    public destroy(): void {
        this.element.remove();
    }

    public getElement(): HTMLLIElement {
        return this.element;
    }

    private render(): void {
        this.element = document.createElement('li');
        this.element.className = 'menu-divider';
        this.element.setAttribute('role', 'separator');
    }
}
