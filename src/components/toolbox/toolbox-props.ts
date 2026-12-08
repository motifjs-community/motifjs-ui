import type { Bind } from '@motifx/core';
import type { ControlProps } from '../../core/control';
import type { ToolboxArmedChangedEventArgs } from './toolbox-armed-changed-event-args';
import type { ToolboxCompact } from './toolbox-compact';
import type { ToolboxDragCancelEventArgs } from './toolbox-drag-cancel-event-args';
import type { ToolboxDragMoveEventArgs } from './toolbox-drag-move-event-args';
import type { ToolboxDragStartEventArgs } from './toolbox-drag-start-event-args';
import type { ToolboxDropEventArgs } from './toolbox-drop-event-args';
import type { ToolboxExpandedEventArgs } from './toolbox-expanded-event-args';
import type { ToolboxGroup } from './toolbox-group';
import type { ToolboxKey } from './toolbox-key';
import type { ToolboxPointer } from './toolbox-pointer';

/** Props of `Toolbox`, in addition to the shared `ControlProps`. Each prop is also a settable, reactive property. */
export interface ToolboxProps extends ControlProps {
  /** The groups, each with its tools. A function is tracked; groups and tools changed in place show after `refresh()`. */
  groups?: Bind<readonly ToolboxGroup[]>;
  /** The id of the armed tool, `null` for none (the pointer). `x-model` provides two-way binding; `onArmedChanged` reports changes. */
  armed?: Bind<ToolboxKey | null>;
  /** The ids of the open groups. Given, it decides over each group's `expanded`; `onExpanded` and `onCollapsed` report the new ones. */
  expandedKeys?: Bind<readonly ToolboxKey[]>;
  /** Shows the search box at the top. The default is `true`. */
  searchEnabled?: Bind<boolean>;
  /** The text the tools are filtered by, as the search box holds it. */
  searchValue?: Bind<string>;
  /** The pointer row at the start of every group, with its text and icon; `null` (the default) for none. */
  pointer?: Bind<ToolboxPointer | null>;
  /** Glyphs only, in a grid (`true`), or rows (`false`, the default); `'auto'` takes the grid while the texts do not fit. */
  compact?: Bind<ToolboxCompact>;
  /** The accessible name of the list of tools. The default is the kit's text for a toolbox. */
  label?: Bind<string>;
  onArmedChanged?: (e: ToolboxArmedChangedEventArgs) => void;
  onExpanded?: (e: ToolboxExpandedEventArgs) => void;
  onCollapsed?: (e: ToolboxExpandedEventArgs) => void;
  /** Occurs when a pressed tool moves past the drag distance. This event is cancelable. */
  onDragStart?: (e: ToolboxDragStartEventArgs) => void;
  onDragMove?: (e: ToolboxDragMoveEventArgs) => void;
  onDrop?: (e: ToolboxDropEventArgs) => void;
  onDragCancel?: (e: ToolboxDragCancelEventArgs) => void;
}
