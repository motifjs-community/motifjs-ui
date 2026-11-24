import type { expression } from '@motifx-community/data';

/** The names the examples' expressions are given, and their types. */
export const orderSchema: expression.Schema = {
  item: '{ id: number, customer: text, email: text?, total: number, status: text, dueOn: date, lines: list<{ product: text, quantity: number, price: number }> }',
  rows: 'list<{ id: number, customer: text, total: number, status: text }>',
};

/** Their values. */
export const orderNames = {
  item: {
    id: 1042,
    customer: 'Ada Yılmaz',
    email: null,
    total: 1250,
    status: 'late',
    dueOn: '2026-03-01',
    lines: [
      { product: 'Lamp', quantity: 2, price: 400 },
      { product: 'Shade', quantity: 3, price: 150 },
    ],
  },
  rows: [
    { id: 1041, customer: 'Can Demir', total: 380, status: 'open' },
    { id: 1042, customer: 'Ada Yılmaz', total: 1250, status: 'late' },
    { id: 1043, customer: 'Ece Kaya', total: 2100, status: 'late' },
  ],
};
