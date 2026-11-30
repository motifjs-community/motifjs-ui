import type { Component } from '@motifx/core';
import { Button, DataGrid, MxForm } from '@motifx-community/ui';
import type { GridColumn } from '@motifx-community/ui';

type Order = { id: number; customer: string; total: number };

const orders: Order[] = Array.from({ length: 300 }, (_, i) => ({ id: i + 1, customer: `Customer ${(i % 40) + 1}`, total: ((i * 37) % 900) + 100 }));

const columns: GridColumn<Order>[] = [
  { field: 'id', title: 'No.', type: 'number', width: 80 },
  { field: 'customer', title: 'Customer', flex: 1 },
  { field: 'total', title: 'Total', type: 'number', format: { style: 'currency', currency: 'EUR' }, width: 130 },
];

/** A window whose content is a grid: the grid fills the content area to its edges and grows with the window. */
export default function GridWindow() {
  let host: Component<HTMLDivElement> | null = null;

  const open = () => {
    const form = new MxForm({
      title: 'Orders',
      showMaximize: true,
      width: '34rem',
      height: '24rem',
      content: <DataGrid rows={orders} rowKey="id" columns={columns} label="Orders" locale="en" />,
    });
    form.show(host!);
  };

  return (
    <>
      <Button text="Open the orders" variant="outline" onclick={open} />
      <div ref={(c: Component<HTMLDivElement>) => (host = c)} />
    </>
  );
}
