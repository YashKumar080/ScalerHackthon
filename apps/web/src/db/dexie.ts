import Dexie, { type Table } from 'dexie';

export type VerificationLevel =
  'READBACK_CONFIRMED' | 'SELLER_TAPPED' | 'MRP_MATCHED' | 'SHOPPER_OVERRIDE';

export interface Basket {
  id: string;
  shopId?: string;
  shopName?: string;
  createdAt: number;
  budgetPaise?: number;
  status: 'open' | 'billed' | 'closed';
}

export interface LockEntry {
  id: string;
  basketId: string;
  shopId?: string;
  version: number;
  supersedes?: string;
  supersedeReason?: 'CORRECTION' | 'USER_EDIT' | 'SELLER_REVISION' | 'DELETED';
  createdAt: number;
  item: {
    canonical: string;
    surface: string;
    category: string;
    loose: boolean;
  };
  quantity: { value: number; unit: string };
  pricePaise: number;
  basis: 'PER_UNIT' | 'TOTAL_FOR_QTY' | 'ASSUMED_PER_UNIT';
  unitPricePaise: number;
  totalPaise: number;
  verification: VerificationLevel;
  transcript: string;
  sellerLang: string;
  shopperLang: string;
  parseConfidence: number;
  confusableShown: boolean;
  audioSha256?: string;
  negotiation?: Array<{ at: number; paise: number; by: 'SELLER' | 'SHOPPER' }>;
  prevHash: string;
  hash: string;
}

export interface BillLine {
  id: string;
  basketId: string;
  lockId: string;
  billedPaise: number;
  source: 'VOICE' | 'TYPED' | 'OCR';
  at: number;
}

export interface Shop {
  id: string;
  name: string;
  type: 'thela' | 'kirana' | 'mandi' | 'supermarket' | 'other';
  createdAt: number;
}

export interface BoliListItem {
  id: string;
  text: string;
  canonical?: string;
  checked: boolean;
  lockId?: string;
  createdAt: number;
}

export interface DisputeRecord {
  id: string;
  lockId: string;
  billedPaise: number;
  lang: string;
  createdAt: number;
  outcome?: 'AGREED' | 'KEPT_AS_BILLED';
}

export class PriceBoliDB extends Dexie {
  baskets!: Table<Basket, string>;
  locks!: Table<LockEntry, string>;
  billLines!: Table<BillLine, string>;
  shops!: Table<Shop, string>;
  boliList!: Table<BoliListItem, string>;
  disputes!: Table<DisputeRecord, string>;

  constructor() {
    super('priceboli_db');
    this.version(1).stores({
      baskets: 'id, status, createdAt',
      locks: 'id, basketId, shopId, supersedes, createdAt, [basketId+createdAt]',
      billLines: 'id, basketId, lockId',
      shops: 'id, name, createdAt',
      boliList: 'id, canonical, checked, createdAt',
      disputes: 'id, lockId, createdAt',
    });
  }
}

export const db = new PriceBoliDB();
