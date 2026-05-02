export function renderMenuLabel(labelValue: string): HTMLSpanElement {
    const label = document.createElement('span');
    label.className = 'menu-label';
    label.textContent = labelValue;
    return label;
}
