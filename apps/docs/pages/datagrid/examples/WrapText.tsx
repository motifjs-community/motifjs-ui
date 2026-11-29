import { reactive } from '@motifx/core';
import { CheckBox, DataGrid, Stack } from '@motifx-community/ui';
import type { GridColumn } from '@motifx-community/ui';

type Ticket = { id: number; subject: string; note: string; status: string };

const SUBJECTS = ['Invoice is missing', 'Cannot sign in', 'Order arrived damaged', 'Change of address', 'Refund request', 'App crashes on start'];
const SENTENCES = [
  'The customer called twice this morning.',
  'We asked for the order number and a photo.',
  'A new parcel goes out with the next delivery, and the old one is picked up at the door.',
  'Waiting for the warehouse to answer.',
  'The same thing happened last month on another order, so the account is flagged for a call from the team lead.',
  'Closed after the customer confirmed.',
];
const STATUSES = ['Open', 'Waiting', 'Solved'];

/** A note of one to five sentences; every seventh starts a second paragraph on a line of its own. */
function noteOf(i: number): string {
  const count = (i * 7) % 5 + 1;
  const parts = Array.from({ length: count }, (_, k) => SENTENCES[(i * 2 + k) % SENTENCES.length]);
  if (i % 7 === 0 && count > 1) return `${parts[0]}\n${parts.slice(1).join(' ')}`;
  return parts.join(' ');
}

const rows: Ticket[] = Array.from({ length: 10_000 }, (_, i) => ({
  id: i + 1,
  subject: SUBJECTS[i % SUBJECTS.length],
  note: noteOf(i),
  status: STATUSES[(i * 5) % STATUSES.length],
}));

/** 10,000 tickets: the notes wrap, and each row is as tall as its note. */
export default function WrapText() {
  const s = reactive({ wrap: true });

  const columns: GridColumn<Ticket>[] = [
    { field: 'id', title: 'No.', type: 'number', width: 80 },
    { field: 'subject', title: 'Subject', width: 190 },
    { field: 'note', title: 'Note', width: 120, flex: 1, wrap: () => s.wrap },
    { field: 'status', title: 'Status', width: 110 },
  ];

  return (
    <>
      <Stack orientation="horizontal" wrap align="center">
        <CheckBox label="Wrap the notes" x-model={() => s.wrap} />
      </Stack>
      <DataGrid
        class="dg-wrap"
        style="block-size: 28rem"
        rows={rows}
        rowKey="id"
        columns={columns}
        label="Support tickets"
        locale="en"
        settings={{ editable: true, striped: true }}
      />
    </>
  );
}
