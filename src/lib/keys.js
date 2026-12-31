/** True while the caret is in a field: a single-key shortcut stands aside. */
export const typing = (e) => e.target.closest?.('input, textarea, [contenteditable="true"]')
