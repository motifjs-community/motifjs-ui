/**
 * The reason a toast closed: its timer ended, its close button, Escape, its action, the toaster's "Close all" button,
 * or a call to `close()` (or `closeAll()`).
 */
export type ToastCloseReason = 'timeout' | 'button' | 'escape' | 'action' | 'all' | 'code';
