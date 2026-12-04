export type TransactionType = 'income' | 'expense';

export type DebtType = 'receivable' | 'payable';
export type DebtStatus = 'unpaid' | 'paid';

export type ThemeMode = 'system' | 'light' | 'dark';

export interface Category {
  id: string;
  name: string;
  type: TransactionType;
  icon: string;
  color: string;
  isCustom?: boolean;
}

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  categoryId: string;
  note: string;
  /** Local date in YYYY-MM-DD format */
  date: string;
  /** Local time in HH:mm format */
  time: string;
  createdAt: number;
  updatedAt: number;
}

export interface DebtRecord {
  id: string;
  /** 'receivable' = orang lain pinjam ke kita (Piutang), 'payable' = kita pinjam ke orang lain (Hutang) */
  type: DebtType;
  personName: string;
  amount: number;
  note: string;
  /** Local date in YYYY-MM-DD format */
  date: string;
  status: DebtStatus;
  paidAt?: number;
  createdAt: number;
  updatedAt: number;
}

export interface AppSettings {
  theme: ThemeMode;
  hideBalance: boolean;
}

export interface BackupPayload {
  app: 'SakuHarian';
  version: 1;
  exportedAt: string;
  transactions: Transaction[];
  customCategories: Category[];
  debts?: DebtRecord[];
}

export type PeriodFilter = 'today' | 'week' | 'month' | 'all';
