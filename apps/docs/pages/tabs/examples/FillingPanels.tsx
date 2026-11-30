import { DataGrid, Tab, Tabs } from '@motifx-community/ui';
import type { GridColumn } from '@motifx-community/ui';

type Order = { id: number; customer: string; total: number };

const orders: Order[] = Array.from({ length: 500 }, (_, i) => ({ id: i + 1, customer: `Customer ${(i % 40) + 1}`, total: ((i * 37) % 900) + 100 }));

const columns: GridColumn<Order>[] = [
  { field: 'id', title: 'No.', type: 'number', width: 80 },
  { field: 'customer', title: 'Customer', flex: 1 },
  { field: 'total', title: 'Total', type: 'number', format: { style: 'currency', currency: 'EUR' }, width: 130 },
];

const TERMS = [
  'Orders are shipped within two working days of payment.',
  'A parcel that arrives damaged is replaced at no cost when it is reported within fourteen days.',
  'Returns are accepted within thirty days, in the original packaging.',
  'Refunds go back to the card or account that paid, within five working days of the return.',
  'Prices include tax. Shipping is free above a total of 50 euros.',
  'An order can be changed or cancelled until it is shipped.',
  'Invoices are sent by email when the order ships.',
  'Questions about an order go to the support team, who answer within one working day.',
  'A gift card is valid for two years and can pay for part of an order.',
  'Items on pre-order ship together on the date shown on the product page, unless the order is split at the customer’s request.',
  'Personal data is used only to handle the order and is kept for as long as the law asks.',
  'These terms change only with thirty days’ notice, sent to the email address on the account.',
];

/** Tabs given a height: the grid fills its panel to the edges, the long text scrolls in its panel, and the last panel keeps the padding it is given. */
export default function FillingPanels() {
  return (
    <Tabs label="Orders" style="block-size: 22rem">
      <Tab title="Orders">
        <DataGrid rows={orders} rowKey="id" columns={columns} label="Orders" locale="en" />
      </Tab>
      <Tab title="Terms">
        <div>
          {TERMS.map((term) => (
            <p key={term}>{term}</p>
          ))}
        </div>
      </Tab>
      <Tab title="Notes" padding="xl">
        <p>This panel is given a wider padding of its own.</p>
      </Tab>
    </Tabs>
  );
}
