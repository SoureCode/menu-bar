export function renderMenuIcon(iconValue: string): HTMLSpanElement {
    const icon = document.createElement('span');
    icon.className = 'menu-icon';
    icon.setAttribute('aria-hidden', 'true');
    icon.textContent = iconValue;
    return icon;
}
