import { InputNumber, type InputNumberProps } from 'antd';

const fmt = (v?: string | number) => `${v ?? ''}`.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const parse = (v?: string) => Number((v ?? '').replace(/\s/g, '').replace(',', '.'));

/** Saisie d'un montant en FCFA avec séparateur de milliers. */
export function MoneyInput(props: InputNumberProps<number>) {
  return (
    <InputNumber<number>
      min={0}
      step={1000}
      style={{ width: '100%' }}
      addonAfter="F"
      formatter={fmt}
      parser={parse as (v?: string) => number}
      {...props}
    />
  );
}

/** Saisie d'une quantité en tonnes. */
export function TonneInput(props: InputNumberProps<number>) {
  return <InputNumber<number> min={0} step={1} style={{ width: '100%' }} addonAfter="t" {...props} />;
}
