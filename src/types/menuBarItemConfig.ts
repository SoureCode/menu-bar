import {MenuConfig} from "./menuConfig";

export interface MenuBarItemConfig {
    id: string;
    label: string;
    enabled?: boolean;
    icon?: string;
    menu?: MenuConfig;
}
