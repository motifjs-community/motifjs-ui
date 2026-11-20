import { reactive } from '@motifx/core';
import { ButtonGroup, PivotGrid, type PivotGridField } from '@motifx-community/ui';
import { makeSales, type Sale } from './sales';

const sales = makeSales(20000);

const fields: PivotGridField<Sale>[] = [
  { field: 'region', title: 'Region', area: 'row' },
  { field: 'date', title: 'Date', type: 'date', area: 'column', groupInterval: ['year', 'quarter', 'month'], expanded: true },
  { field: 'amount', title: 'Amount', type: 'number', area: 'data', summaryType: 'sum', format: { maximumFractionDigits: 0 } },
];

const LOCALES = [
  { value: 'en-US', text: 'English' },
  { value: 'tr-TR', text: 'Türkçe' },
  { value: 'de-DE', text: 'Deutsch' },
];

/** The locale of the numbers and the month names, and strings of this pivot's own. */
export default function Localization() {
  const s = reactive({ locale: 'en-US' });

  return (
    <>
      <ButtonGroup label="Locale" items={LOCALES} x-model={() => s.locale} />
      <PivotGrid
        class="pg-localization"
        style="block-size: 16rem"
        data={sales}
        fields={fields}
        locale={() => s.locale}
        texts={{ pivotQuarter: 'Quarter {quarter}', pivotTotal: 'All of {member}', pivotGrandTotal: 'Every region' }}
        label="Sales by region and month"
      />
    </>
  );
}
