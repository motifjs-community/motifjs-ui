import { reactive } from '@motifx/core';
import { expression } from '@motifx-community/data';
import { ExpressionEditor } from '@motifx-community/ui';

const schema: expression.Schema = {
  item: '{ name: text, email: text?, total: number, orders: list<{ total: number, status: text }> }',
  rows: 'list<{ total: number, status: text }>',
};

/** The values the expression is worked out with. */
const names = {
  item: {
    name: 'Ada Yılmaz',
    email: null,
    total: 1250,
    orders: [
      { total: 400, status: 'paid' },
      { total: 850, status: 'late' },
    ],
  },
  rows: [
    { total: 380, status: 'open' },
    { total: 1250, status: 'late' },
    { total: 2100, status: 'paid' },
  ],
};

/** Type an expression over `item` and `rows`; the value below follows it. */
export default function Playground() {
  const s = reactive({ text: 'sum(item.orders, o => o.total) > 1000 ? upper(item.name) : item.name' });

  const value = () => {
    try {
      return JSON.stringify(expression.run(s.text, names));
    } catch (e) {
      return e instanceof expression.ExpressionError ? `${e.code}: ${e.message}` : String(e);
    }
  };

  return (
    <>
      <ExpressionEditor label="Expression" schema={schema} x-model={() => s.text} stretch />
      <output>{() => `Value: ${value()}`}</output>
    </>
  );
}
