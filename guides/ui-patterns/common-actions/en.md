## Intent

The same action is called "Lưu", "Cập nhật" and "OK" on three screens, two buttons fight to be the main one, and "Xoá" means both "gone for good" and "out of this playlist". This page fixes which action leads, where actions sit and what each common action is called, so people recognise an action by its name and place on every AdTRUE screen.

## Anatomy

| Area | Main action | Other actions | Component |
|---|---|---|---|
| Form, dialog | One filled button, last | Secondary before it, aligned to the end | [Form actions](/components/form-actions/), [Confirm](/components/confirm/) |
| Page header | One filled button | At most 3 buttons in all; the rest in a "…" menu | [Page header](/components/page-header/), [Dropdown menu](/components/dropdown-menu/) |
| Table row | — (rows have no filled button) | At most 2 subtle buttons; the rest in a "…" menu | [Overflow content](/ui-patterns/overflow-content/) |
| Selected table rows | One filled button on the bulk bar | Others beside it | `at-table__bulk` on [Table](/components/table/) |
| Toolbar of icons | — | Icon buttons with an `aria-label` | [Icon button](/components/icon-button/), [Button group](/components/button-group/) |

### Standard labels

| Action | Label | Tabler icon | When | Not to confuse with |
|---|---|---|---|---|
| Add | "Thêm" | `plus` | Put an existing item into a group ("Thêm màn hình" to a campaign) | Create: makes a new record |
| Create | "Tạo" | `plus` | Make a new record ("Tạo chiến dịch") | Add |
| Edit | "Sửa" | `pencil` | Open a record or a field for changes | — |
| Save | "Lưu" | none | Keep the changes of a form ("Lưu playlist") | Submit for approval |
| Cancel | "Huỷ" | none | Leave without the changes; nothing is deleted | Delete |
| Delete | "Xoá" | `trash`, danger | The record is gone for good; ask with [Confirm](/components/confirm/) | Remove |
| Remove | "Gỡ" | `x` | Take an item out of a group; the record stays. [Popconfirm](/components/popconfirm/) or a toast with "Hoàn tác" | Delete (Carbon's delete / remove pair) |
| Close | "Đóng" | `x` | Close an overlay; no data is lost | Cancel |
| Export | "Xuất" | `download` | Download data as a file | — |
| Import | "Nhập" | `upload` | Load data from a file | — |
| Filter | "Lọc" | `filter` | Narrow a list by fields | Search |
| Search | "Tìm" | `search` | Find by typed text | Filter |
| Refresh | "Làm mới" | `refresh` | Load the latest data again | Reset |
| Reset | "Đặt lại" | none | Back to the default values; ask first if data is lost | Refresh |
| Duplicate | "Nhân bản" | `copy` | Make a new record from this one | Copy |
| Copy | "Chép" | `copy` | Put text on the clipboard | Duplicate |
| Submit for approval | "Gửi duyệt" | `send` | Send to an approver | Save |

## Rules

- **One filled button per area.** A page header, a form, a dialog and a bulk bar each have at most one `at-btn--filled`; secondary actions use `at-btn`, minor ones `at-btn--subtle`.
- **Secondary first, main last, aligned to the end** in forms and dialogs, as [Form actions](/components/form-actions/) and [Confirm](/components/confirm/) do.
- **At most 3 buttons in a page header and 2 on a table row,** the rest go into a "…" menu.
- **Dangerous actions are red and come last in a menu.** Delete asks for confirmation with [Confirm](/components/confirm/); remove uses [Popconfirm](/components/popconfirm/) or an undo toast. On a settings page they go in a danger zone: a separate [Card](/components/card/) (`at-card--danger`) after the form, never beside its save button.
- **Labels are a verb plus a noun** ("Lưu playlist", "Thêm màn hình"). Never "OK", "Gửi" or "Đồng ý": the label must say what happens.
- **Use the standard label of the table above** for these actions, with its icon or with none, the same on every screen.
- **Icon buttons carry the verb in `aria-label`** ("Gỡ khỏi playlist: Tết 2027 · 15 giây"), naming the item when there are several on the page.

## Do and don't

<!-- example: dialog-actions -->

<!-- example: page-header-actions -->

<!-- example: remove-from-group -->

<!-- example: two-filled -->

<!-- example: delete-for-remove -->

<!-- example: vague-labels -->

## Accessibility

- Buttons are named by their visible label; icon buttons by an `aria-label` that starts with the same verb as the standard label.
- Order in the DOM is the reading order: in a form the main action is the last button, also for keyboard users.
- A "…" menu trigger names what it acts on ("Thao tác khác với danh sách màn hình"), not a bare "…".
- The danger color never carries the meaning alone: the label says "Xoá" and the confirmation names what goes.

## Extending

- **A new common action** (archive, publish): add it to this table first, with its label, icon and the action it is confused with, then use it.

### Choosing a component to pick several items

| If people pick… | Use |
|---|---|
| a few options that fit on the form | [Checkbox](/components/checkbox/) group |
| several options from a flat list with search | [Multi-select](/components/multi-select/) |
| several items of a hierarchy, in one field | [Tree select](/components/tree-select/) |
| one node at any level of a hierarchy (a folder) | single [Tree select](/components/tree-select/) |
| many items they need to review before saving | [Transfer](/components/transfer/) |
