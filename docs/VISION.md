# MenuBar

MenuBar is a standalone JS library for building classic desktop-style application menus in the browser — top-level items with dropdown commands; names like `File`, `Edit`, `View`, and `Help` are examples only.

## Concepts

- **MenuBar** — the horizontal root bar that contains top-level menu items
- **Menu** — a top-level item in the bar; labels are app-defined and examples like `File` or `Edit` are not required
- **Dropdown** — the floating panel attached to a Menu, containing actions
- **Item** — a selectable command row inside a Dropdown
- **Menu Path** — the ordered stack of open Dropdowns from a top-level Menu through nested Items
- **Divider** — a visual separator between Item groups
- **Shortcut** — an optional keybinding label shown on the right side of an Item
- **Item State** — an Item can be normal, disabled, checked, or part of a radio group

## Layout

The MenuBar is rendered as a single horizontal bar. Each Menu can open one Dropdown anchored to it.

## Behavior

- Clicking a Menu opens its Dropdown
- Clicking another Menu switches the open Dropdown to that Menu
- Clicking outside closes the open Dropdown
- Selecting an Item closes the Dropdown and emits the Item action
- Disabled Items are visible but not selectable
- Keyboard navigation works across Menus and Items
- An Item can open another Dropdown, forming a stacked menu path that can be closed back to its parent
- Checked and radio Items reflect application state while remaining regular command targets
- Open and close interactions are consistent across mouse and keyboard usage
- Focus follows the active menu path and returns to the invoking context when menus close
- Menu and Item semantics are exposed for assistive technologies
- Dropdown placement stays anchored to its Menu or parent Item while remaining visible within the viewport
- The public API exposes declarative menu data and explicit open, close, and select events
- Menu names and command labels are fully application-defined
- Menu and Item labels may include optional icons as part of their display content
