import { data } from '@motifx-community/data';
import type { Sale } from './sales';

/**
 * Sales in memory acting as a server that computes pivots (`capabilities.pivot`): it answers a little later, computes
 * the children of the open members only, and can fail its next answer.
 */
export class SalesServer extends data.ArrayAdapter<Sale, number> {
  private failing = false;

  constructor(
    private readonly sales: Sale[],
    private readonly asked: (options: data.PivotLoadOptions<Sale>) => void,
  ) {
    super({ data: sales, key: 'id' });
  }

  failNext() {
    this.failing = true;
  }

  protected override backendCapabilities(): data.Capabilities {
    return { ...super.backendCapabilities(), pivot: true };
  }

  protected override async loadPivotGroups(options: data.PivotLoadOptions<Sale>): Promise<unknown> {
    this.asked(options);
    await new Promise((done) => setTimeout(done, 400));
    if (this.failing) {
      this.failing = false;
      throw new Error('The sales service did not answer.');
    }
    return data.pivotGroups(this.sales, options);
  }
}
