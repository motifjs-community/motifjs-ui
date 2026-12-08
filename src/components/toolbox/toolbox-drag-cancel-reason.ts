/** Why a drag out of a `Toolbox` ended without a drop: Escape, the browser took the pointer, or code (`cancelDrag`, the toolbox disabled or disposed). */
export type ToolboxDragCancelReason = 'escape' | 'pointer' | 'code';
