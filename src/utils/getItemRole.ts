import type {MenuActionItemConfig} from '../types/menuActionItemConfig';

export function getItemRole(item: MenuActionItemConfig): string {
    if (item.radioGroup) {
        return 'menuitemradio';
    }

    if (item.checked !== undefined) {
        return 'menuitemcheckbox';
    }

    return 'menuitem';
}
