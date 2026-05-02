import type {MenuBarItemConfig} from './menuBarItemConfig.js';

export interface MenuBarConfig {
    mount: HTMLElement;
    label: string;
    className?: string;
    closeOnSelect?: boolean;
    items?: MenuBarItemConfig[];
}
