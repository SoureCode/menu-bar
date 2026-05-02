import type {MenuActionItemConfig} from '../types/menuActionItemConfig';
import type {MenuItemConfig} from '../types/menuItemConfig';

export function isMenuActionItemConfig(item: MenuItemConfig): item is MenuActionItemConfig {
    return item.type === 'item';
}
