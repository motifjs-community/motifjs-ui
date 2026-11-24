import { ExpressionEditor } from '@motifx-community/ui';
import { orderSchema } from './order';

/** Read-only and disabled keep the colors; required fails while it is empty. */
export default function States() {
  return (
    <>
      <ExpressionEditor label="Read-only" schema={orderSchema} value="sum(rows, r => r.total)" readOnly />
      <ExpressionEditor label="Disabled" schema={orderSchema} value="item.total * 1.2" disabled />
      <ExpressionEditor label="Required" schema={orderSchema} required placeholder="item.total > 0" />
    </>
  );
}
