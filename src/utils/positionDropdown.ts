export interface PositionResult {
    flippedX: boolean;
}

export function positionDropdown(list: HTMLElement, anchor: HTMLElement, isSubmenu: boolean): PositionResult {
    const anchorRect = anchor.getBoundingClientRect();
    const viewportWidth = window.innerWidth || document.documentElement.clientWidth || 1024;
    const viewportHeight = window.innerHeight || document.documentElement.clientHeight || 768;

    list.style.position = 'fixed';
    list.style.visibility = 'hidden';

    const listRect = list.getBoundingClientRect();
    const width = listRect.width || 220;
    const height = listRect.height || 180;

    let left = isSubmenu ? anchorRect.right : anchorRect.left;
    let top = isSubmenu ? anchorRect.top : anchorRect.bottom;
    let flippedX = false;

    if (left + width > viewportWidth) {
        left = isSubmenu ? anchorRect.left - width : Math.max(0, viewportWidth - width);
        flippedX = isSubmenu;
    }

    if (top + height > viewportHeight) {
        top = isSubmenu ? Math.max(0, viewportHeight - height) : anchorRect.top - height;
    }

    if (top < 0) {
        top = 0;
    }

    if (left < 0) {
        left = 0;
    }

    list.style.left = `${left}px`;
    list.style.top = `${top}px`;
    list.style.visibility = 'visible';

    return {flippedX};
}
