import { BanknoteBreakdown, BanknoteSpec } from '../types/game';

export const BANKNOTE_SPECS: BanknoteSpec[] = [
  { value: 500, body: '#f79646', circle: '#2282c6', corners: '#f26363', label: '₱500' },
  { value: 200, body: '#92d032', circle: '#facc36', corners: '#2282c6', label: '₱200' },
  { value: 100, body: '#7c5aa6', circle: '#f26363', corners: '#facc36', label: '₱100' },
  { value: 50, body: '#2282c6', circle: '#f79646', corners: '#f26363', label: '₱50' },
  { value: 20, body: '#f26363', circle: '#facc36', corners: '#92d032', label: '₱20' },
  { value: 10, body: '#facc36', circle: '#92d032', corners: '#2282c6', label: '₱10' },
];

export const BANKNOTE_MAP: Record<number, BanknoteSpec> = BANKNOTE_SPECS.reduce((acc, b) => {
  acc[b.value] = b;
  return acc;
}, {} as Record<number, BanknoteSpec>);

export function breakDownMoney(amount: number): BanknoteBreakdown[] {
  let rem = Math.max(0, Math.floor(amount / 10) * 10);
  const bills: BanknoteBreakdown[] = [];
  for (const spec of BANKNOTE_SPECS) {
    const count = Math.floor(rem / spec.value);
    if (count > 0) {
      bills.push({ value: spec.value, count });
      rem -= count * spec.value;
    }
  }
  return bills;
}
