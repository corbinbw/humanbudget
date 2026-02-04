export type Category = 'groceries' | 'eating_out' | 'fun' | 'misc';

export interface CategoryData {
  allocated: number;
  spent: number;
}

export interface FixedExpenses {
  rent: number;
  utilities: number;
  gas: number;
  subscriptions: number;
  other: number;
}

export interface Transaction {
  id: string;
  amount: number;
  category: Category;
  note?: string;
  date: string;
}

export type SavingsMode = 'amount' | 'percentage';

export interface SavingsData {
  mode: SavingsMode;
  value: number;      // User input (dollar amount OR percentage 0-100)
  calculated: number; // Actual dollar amount saved
}

export interface BudgetData {
  income: number;
  tithing: number;           // Always 10% of income (calculated)
  savings: SavingsData;
  fixedExpenses: FixedExpenses;
  categories: Record<Category, CategoryData>;
  customAllocations?: Record<Category, number>;  // Optional custom percentages (0-1)
  transactions: Transaction[];
  setupComplete: boolean;
  createdAt: string;
  monthYear: string; // Format: "2024-02" to track which month this budget is for
}

export interface CategoryInfo {
  name: string;
  color: string;
  bgColor: string;
  icon: string;
  avgCost: number;
  unit: string;
}
