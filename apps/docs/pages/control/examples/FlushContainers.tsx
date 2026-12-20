import { reactive } from '@motifx/core';
import { Accordion, AccordionItem, Button, DataGrid, ListBox, Popover, Stack, Tab, Tabs } from '@motifx-community/ui';

const people = ['Ada Lovelace', 'Grace Hopper', 'Alan Turing'];

const rows = [
  { id: 1, city: 'İzmir', orders: 42 },
  { id: 2, city: 'Ankara', orders: 37 },
  { id: 3, city: 'Bursa', orders: 18 }
];

/** The same grid in every container: `flush` sets it on the container's edges, without a frame of its own. */
function Orders() {
  return (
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
  );
}

/** A grid on the edges of a tab, an accordion's section and a popover; the text beside it keeps their padding. */
export default function FlushContainers() {
  const s = reactive({ open: false, person: 'Grace Hopper' as string | null });
  let button!: Button;

  return (
    <Stack gap="lg" class="ctl-flush-containers">
      <Tabs label="Sales">
        <Tab title="Orders">
          <Orders />
          <p>Three cities, 97 orders this week.</p>
        </Tab>
        <Tab title="Team">
          <ListBox flush label="Person" labelMode="hidden" items={people} x-model={() => s.person} />
        </Tab>
      </Tabs>
      <Accordion>
        <AccordionItem title="Orders" expanded>
          <Orders />
          <p>Three cities, 97 orders this week.</p>
        </AccordionItem>
      </Accordion>
      <Button ref={(b: Button) => (button = b)} text="Orders in a popover" variant="outline" />
      <Popover target={() => button} title="Orders" width="18rem" x-model={() => s.open}>
        <Orders />
      </Popover>
    </Stack>
  );
}
