import {MenuBar} from './menuBar.js';

const mount = document.getElementById('app');

if (mount) {
    new MenuBar({
        mount,
        label: 'Application menu',
        items: [
            {
                id: 'file-item',
                label: 'File',
                icon: '📁',
                menu: {
                    id: 'file',
                    label: 'File',
                    items: [
                        {type: 'item', id: 'new-file', label: 'New File', shortcut: 'Ctrl+N', icon: '📄'},
                        {type: 'item', id: 'new-window', label: 'New Window', shortcut: 'Ctrl+Shift+N'},
                        {
                            type: 'item',
                            id: 'open-recent',
                            label: 'Open Recent',
                            items: [
                                {type: 'item', id: 'recent-project-a', label: 'Project A', icon: '🟢'},
                                {type: 'item', id: 'recent-project-b', label: 'Project B', disabled: true},
                                {type: 'divider'},
                                {
                                    type: 'item',
                                    id: 'recent-workspaces',
                                    label: 'Workspaces',
                                    items: [
                                        {type: 'item', id: 'workspace-design', label: 'Design System'},
                                        {type: 'item', id: 'workspace-platform', label: 'Platform'},
                                    ],
                                },
                            ],
                        },
                        {type: 'divider'},
                        {type: 'item', id: 'autosave', label: 'Auto Save', checked: true},
                        {type: 'item', id: 'readonly', label: 'Read Only', checked: false},
                        {type: 'divider'},
                        {type: 'item', id: 'quit', label: 'Quit', shortcut: 'Alt+F4'},
                    ],
                },
            },
            {
                id: 'edit-item',
                label: 'Edit',
                icon: '✏️',
                menu: {
                    id: 'edit',
                    label: 'Edit',
                    items: [
                        {type: 'item', id: 'undo', label: 'Undo', shortcut: 'Ctrl+Z'},
                        {type: 'item', id: 'redo', label: 'Redo', shortcut: 'Ctrl+Y', disabled: true},
                        {type: 'divider'},
                        {type: 'item', id: 'cut', label: 'Cut', shortcut: 'Ctrl+X'},
                        {type: 'item', id: 'copy', label: 'Copy', shortcut: 'Ctrl+C'},
                        {type: 'item', id: 'paste', label: 'Paste', shortcut: 'Ctrl+V'},
                        {type: 'divider'},
                        {
                            type: 'item',
                            id: 'preferences',
                            label: 'Preferences',
                            items: [
                                {type: 'item', id: 'font-size-12', label: 'Font 12', radioGroup: 'font-size', checked: false},
                                {type: 'item', id: 'font-size-14', label: 'Font 14', radioGroup: 'font-size', checked: true},
                                {type: 'item', id: 'font-size-16', label: 'Font 16', radioGroup: 'font-size', checked: false},
                            ],
                        },
                    ],
                },
            },
            {
                id: 'view-item',
                label: 'View',
                menu: {
                    id: 'view',
                    label: 'View',
                    items: [
                        {type: 'item', id: 'word-wrap', label: 'Word Wrap', checked: true},
                        {type: 'item', id: 'minimap', label: 'Minimap', checked: false},
                        {type: 'item', id: 'breadcrumbs', label: 'Breadcrumbs', checked: true},
                        {type: 'divider'},
                        {type: 'item', id: 'theme-light', label: 'Light', radioGroup: 'Theme', checked: false},
                        {type: 'item', id: 'theme-dark', label: 'Dark', radioGroup: 'Theme', checked: true},
                        {type: 'item', id: 'theme-system', label: 'System', radioGroup: 'Theme', checked: false},
                        {type: 'divider'},
                        {type: 'item', id: 'zoom-in', label: 'Zoom In', shortcut: 'Ctrl++'},
                        {type: 'item', id: 'zoom-out', label: 'Zoom Out', shortcut: 'Ctrl+-'},
                    ],
                },
            },
        ],
    });
}
