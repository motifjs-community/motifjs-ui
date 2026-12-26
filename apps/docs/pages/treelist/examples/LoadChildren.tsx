import { TreeList, type GridColumn } from '@motifx-community/ui';

/** A file or a folder whose contents load when it first opens. */
interface Entry {
  id: string;
  name: string;
  size?: number;
  /** `false` for a file; folders do not say, so they keep their arrow until they open empty. */
  hasChildren?: boolean;
}

const DISK: Entry[] = [
  { id: 'documents', name: 'Documents' },
  { id: 'shared', name: 'Shared' },
  { id: 'empty', name: 'Empty folder' },
  { id: 'notes.txt', name: 'notes.txt', size: 2_400, hasChildren: false },
];

const CONTENTS: Record<string, Entry[]> = {
  documents: [
    { id: 'documents/reports', name: 'Reports' },
    { id: 'documents/plan.pdf', name: 'plan.pdf', size: 320_000, hasChildren: false },
  ],
  'documents/reports': [{ id: 'documents/reports/q1.xlsx', name: 'q1.xlsx', size: 48_000, hasChildren: false }],
  shared: [{ id: 'shared/team.xlsx', name: 'team.xlsx', size: 96_000, hasChildren: false }],
  empty: [],
};

const columns: GridColumn<Entry>[] = [
  { field: 'name', title: 'Name', width: 260, flex: 1 },
  { field: 'size', title: 'Size', type: 'number', width: 120, format: (v) => (v == null ? '' : `${Math.round(Number(v) / 100) / 10} KB`) },
];

let sharedFailed = false;

/** Contents that arrive after a moment; "Shared" fails once, and opening it again tries again. */
function loadChildren(row: Entry): Promise<Entry[]> {
  return new Promise((resolve, reject) =>
    setTimeout(() => {
      if (row.id === 'shared' && !sharedFailed) {
        sharedFailed = true;
        reject(new Error('The share is not reachable.'));
      } else resolve(CONTENTS[row.id] ?? []);
    }, 600),
  );
}

/** Rows that load below a row the first time it opens. */
export default function LoadChildren() {
  return <TreeList class="tl-lazy" style="block-size: 18rem" rows={DISK} loadChildren={loadChildren} columns={columns} label="Disk" locale="en" />;
}
