import type { LayoutStorage } from '../../datagrid/layout-storage';
import type { PivotGridAxisState, PivotGridFieldState, PivotGridState } from '../pivot-grid-state';

const PREFIX = 'motifx-ui:pivot-grid:';
const AREAS = ['row', 'column', 'data', 'filter'];

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

/**
 * A pivot's state in `localStorage` (or the storage given) under its `layoutKey`. Dates among filter values and member
 * keys come back as dates. Storage can be missing, full or blocked (a private window, a sandbox): then nothing is kept
 * and nothing fails; a kept value that cannot be read is no state.
 */
export class PivotStateStore {
  constructor(
    private readonly key: string,
    private readonly storage?: LayoutStorage,
  ) {}

  private get place(): LayoutStorage | undefined {
    return this.storage ?? globalThis.localStorage;
  }

  /** The kept state, or `null` when there is none or it cannot be read. */
  read(): PivotGridState | null {
    try {
      const text = this.place?.getItem(PREFIX + this.key);
      return text ? readState(JSON.parse(text, revive)) : null;
    } catch {
      return null;
    }
  }

  write(state: PivotGridState) {
    try {
      this.place?.setItem(PREFIX + this.key, JSON.stringify(state, keepDates));
    } catch {
      // Full or blocked storage: the state is not kept.
    }
  }

  clear() {
    try {
      this.place?.removeItem(PREFIX + this.key);
    } catch {
      // Blocked storage.
    }
  }
}

/** A state as it was given or kept, its parts that cannot be read left out; `null` for no state. */
export function readState(value: unknown): PivotGridState | null {
  if (!isObject(value) || !Array.isArray(value.fields) || !isObject(value.expanded)) return null;
  const fields = value.fields.filter((f): f is PivotGridFieldState => isObject(f) && (typeof f.id === 'string' || typeof f.id === 'number')).map(readField);
  const state: PivotGridState = { fields, expanded: { row: readAxis(value.expanded.row), column: readAxis(value.expanded.column) } };
  if (isObject(value.widths)) {
    const widths: NonNullable<PivotGridState['widths']> = {};
    for (const key of ['tree', 'titles', 'data'] as const) if (isWidth(value.widths[key])) widths[key] = value.widths[key] as number;
    if (Object.keys(widths).length) state.widths = widths;
  }
  return state;
}

const isWidth = (v: unknown): boolean => typeof v === 'number' && Number.isFinite(v) && v > 0;

function readField(f: PivotGridFieldState): PivotGridFieldState {
  const out: PivotGridFieldState = { id: f.id };
  const take = <K extends keyof PivotGridFieldState>(key: K, ok: (v: unknown) => boolean) => {
    if (!(key in f)) return;
    const v = f[key];
    if (v === null || ok(v)) out[key] = v;
  };
  take('area', (v) => AREAS.includes(v as string));
  take('areaIndex', (v) => typeof v === 'number' && Number.isInteger(v));
  take('visible', (v) => typeof v === 'boolean');
  take('sortOrder', (v) => v === 'asc' || v === 'desc');
  take('sortBySummaryField', (v) => typeof v === 'string' || typeof v === 'number');
  take('sortBySummaryPath', Array.isArray);
  take('filterValues', Array.isArray);
  take('filterType', (v) => v === 'include' || v === 'exclude');
  take('width', isWidth);
  return out;
}

function readAxis(value: unknown): PivotGridAxisState {
  const axis: PivotGridAxisState = { levels: [], members: [] };
  if (!isObject(value)) return axis;
  if (typeof value.all === 'boolean') axis.all = value.all;
  if (Array.isArray(value.levels)) axis.levels = value.levels.filter((l): l is PivotGridAxisState['levels'][number] => isObject(l) && Number.isInteger(l.level) && (l.level as number) >= 0 && typeof l.expanded === 'boolean');
  if (Array.isArray(value.members)) axis.members = value.members.filter((m): m is PivotGridAxisState['members'][number] => isObject(m) && Array.isArray(m.path) && typeof m.expanded === 'boolean');
  return axis;
}

/** Writes a date as `{ $date }`: JSON would make it a text, and a filter value or a key must stay a date. */
function keepDates(this: Record<string, unknown>, key: string, value: unknown): unknown {
  const raw = this[key];
  return raw instanceof Date ? { $date: raw.toISOString() } : value;
}

function revive(_key: string, value: unknown): unknown {
  return isObject(value) && typeof value.$date === 'string' && Object.keys(value).length === 1 ? new Date(value.$date) : value;
}
