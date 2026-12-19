import { reactive } from '@motifx/core';
import { data } from '@motifx-community/data';
import { GridLookup } from '@motifx-community/ui';
import { SlowAdapter } from '../../../shared/slow-adapter';

interface Customer {
  id: number;
  company: string;
  city: string;
  since: string;
  credit: number;
  active: boolean;
}

const cities = ['Berlin', 'London', 'Madrid', 'México D.F.', 'Paris', 'São Paulo', 'İstanbul', 'Seattle'];
const rows: Customer[] = Array.from({ length: 5000 }, (_, i) => ({
  id: i + 1,
  company: `${['Alfreds', 'Bon app', 'Ernst', 'Folk och fä', 'Hanari', 'Island', 'Lehmanns', 'Wartian'][i % 8]} ${['Futterkiste', 'Trading', 'Handel', 'HB', 'Carnes', 'Markt', 'Foods', 'Herkku'][(i >> 3) % 8]} ${i + 1}`,
  city: cities[(i * 3 + (i >> 3)) % 8],
  since: `${2015 + (i % 11)}-${String((i % 12) + 1).padStart(2, '0')}-${String((i % 28) + 1).padStart(2, '0')}`,
  credit: ((i * 137) % 200) * 250,
  active: i % 7 !== 0,
}));

/** 5,000 customers behind a server that answers after 250 ms, narrowed down by several columns at once. The value is a row on no loaded page. */
export default function Customers() {
  const order = reactive({ customer: 4321 as number | null });
  const customers = new data.DataSource<Customer, number>({
    adapter: new SlowAdapter<Customer, number>({ data: rows, key: 'id' }, 250),
    loadMode: 'blocks',
    pageSize: 50,
  });

  return (
    <>
      <GridLookup
        class="gl-field"
        label="&Customer"
        placeholder="Choose a customer"
        dataSource={customers}
        textField="company"
        valueField="id"
        columns={[
          { field: 'company', title: 'Company', flex: 2, width: 200 },
          { field: 'city', title: 'City', width: 120 },
          { field: 'since', title: 'Since', type: 'date', width: 140 },
          { field: 'credit', title: 'Credit', type: 'number', width: 110 },
          { field: 'active', title: 'Active', type: 'boolean', width: 90 },
        ]}
        settings={{ headerFilter: true }}
        clearButton
        x-model={() => order.customer}
        stretch
      />
      <output class="gl-customer">{() => `customer: ${order.customer ?? '—'}`}</output>
    </>
  );
}
