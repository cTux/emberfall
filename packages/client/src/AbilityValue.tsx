import { number } from './equipment/number';

export function AbilityValue({ value }: { value: number }) {
  return <span data-stat-value>{number(value)}</span>;
}
