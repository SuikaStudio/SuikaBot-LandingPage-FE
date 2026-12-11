import type React from 'react'

// For illustrations of chats (hero phone, step cards, feature panels): not content to copy, so no text selection,
// no context menu and no dragging their images out. Spread on the wrapper and add noCopyClass to its className.
export const noCopy = {
  onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
  onDragStart: (e: React.DragEvent) => e.preventDefault(),
}
export const noCopyClass = 'select-none [-webkit-touch-callout:none]'
