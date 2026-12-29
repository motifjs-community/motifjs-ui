import type { WindowBox } from '../../parts/window/window-box';

/** What a resize starts from, read once at the press or the key: the box, its area's size (none without one), and how it is laid out. */
export interface ResizeStart {
    box: WindowBox;
    room: { w: number; h: number } | null;
    positioned: boolean;
    rtl: boolean;
}
