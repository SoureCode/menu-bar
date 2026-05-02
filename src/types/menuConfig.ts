import type {MenuItemConfig} from './menuItemConfig.js';

export interface MenuConfig {
    id: string;
    label: string;
    icon?: string;
    closeOnSelect?: boolean;
    items: MenuItemConfig[];
}
