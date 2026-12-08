import { reactive } from '@motifx/core';
import { Card, DataGrid, ListBox, Stack } from '@motifx-community/ui';

const people = ['Ada Lovelace', 'Grace Hopper', 'Alan Turing', 'Katherine Johnson'];

const rows = [
  { id: 1, city: 'İzmir', orders: 42 },
  { id: 2, city: 'Ankara', orders: 37 },
  { id: 3, city: 'Bursa', orders: 18 }
];

/**
 * `flush` sets a control on the card's edges: a list under the header, on the sides and the bottom; a table with
 * nothing above it, on the top and the sides. Their frames give way to the card's.
 */
export default function Flush() {
  const s = reactive({ person: 'Grace Hopper' as string | null });

  return (
    <Stack orientation="horizontal" gap="md" align="start" wrap class="card-flush">
      <Card title="Team" subtitle="4 people" style="inline-size: 18rem">
        <ListBox flush label="Person" labelMode="hidden" items={people} x-model={() => s.person} />
      </Card>
      <Card style="inline-size: 18rem">
        <DataGrid
          flush
          rows={rows}
          rowKey="id"
          label="Orders by city"
          columns={[
            { field: 'city', title: 'City', flex: 1 },
            { field: 'orders', title: 'Orders', type: 'number', width: 90 }
          ]}
        />
        <p>Three cities, 97 orders this week.</p>
      </Card>
    </Stack>
  );
}
