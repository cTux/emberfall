import type { BackpackItem } from './backpack-item.ts';

export interface Merchant {
  craftsman?: Merchant;
  mage?: Merchant;
  refreshAt?: number;
  coins: number;
  backpack: BackpackItem[];
  buyback: BackpackItem[];
}
