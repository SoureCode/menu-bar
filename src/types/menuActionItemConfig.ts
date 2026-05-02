import type {MenuItemConfig} from './menuItemConfig.js';

export interface MenuActionItemConfig {
    type: 'item';
    id: string;
    label: string;
    shortcut?: string;
    icon?: string;
    disabled?: boolean;
    checked?: boolean;
    radioGroup?: string;
    closeOnSelect?: boolean;
    items?: MenuItemConfig[];
}
