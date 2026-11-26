import { data } from '@motifx-community/data';
import { SlowAdapter } from '../../../../shared/slow-adapter';

export interface Product {
  id: number;
  name: string;
  price: number;
  stock: number;
}

/** A few products, fresh objects every time, so each example edits its own. */
export function makeProducts(): Product[] {
  return [
    { id: 1, name: 'Walnut desk', price: 420, stock: 8 },
    { id: 2, name: 'Oak bookshelf', price: 260, stock: 14 },
    { id: 3, name: 'Beech chair', price: 95, stock: 40 },
    { id: 4, name: 'Pine side table', price: 70, stock: 22 },
    { id: 5, name: 'Cherry cabinet', price: 540, stock: 5 },
  ];
}

/** Products in memory that answer like a server: writes take a moment, and a name another product already has is rejected with a field message. */
export class ProductService extends SlowAdapter<Product, number> {
  constructor() {
    super({ data: makeProducts(), key: 'id', createKey: (_values, rows) => Math.max(0, ...rows.map((r) => r.id)) + 1 });
  }

  protected override insertRow(values: Partial<Product>): Promise<Partial<Product>> {
    return this.write(values.name, null, () => super.insertRow(values));
  }

  protected override updateRow(key: number, changes: Partial<Product>): Promise<Partial<Product>> {
    return this.write(changes.name, key, () => super.updateRow(key, changes));
  }

  protected override removeRow(key: number): Promise<void> {
    return this.write(undefined, key, () => super.removeRow(key));
  }

  private async write<R>(name: string | undefined, key: number | null, save: () => Promise<R>): Promise<R> {
    await new Promise((done) => setTimeout(done, 600));
    const taken = name !== undefined && this.rows.some((row) => row.id !== key && row.name.trim().toLowerCase() === name.trim().toLowerCase());
    if (taken) {
      const message = 'Another product already has this name.';
      throw data.DataError.create('MJD202', { operation: 'save', fields: { name: message } }, 'The service rejected the row');
    }
    return save();
  }
}
