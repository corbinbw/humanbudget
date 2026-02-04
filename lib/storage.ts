import { BudgetData, SavingsMode, Category } from './types';
import { STORAGE_KEY, DEFAULT_ALLOCATIONS } from './constants';

export function getCurrentMonthYear(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

export function getDaysRemainingInMonth(): number {
  const now = new Date();
  const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  return lastDay.getDate() - now.getDate() + 1;
}

export function getDaysInMonth(): number {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
}

export function saveBudgetData(data: BudgetData): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function clearBudgetData(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(STORAGE_KEY);
}

export function loadBudgetData(): BudgetData | null {
  if (typeof window === 'undefined') return null;

  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) return null;

  try {
    const data = JSON.parse(stored) as BudgetData;

    // Check if data has new required fields (tithing, savings) and new categories
    // If not, clear old data and return null to force re-setup
    if (
      data.tithing === undefined ||
      data.savings === undefined ||
      data.categories.groceries === undefined ||
      data.categories.eating_out === undefined
    ) {
      clearBudgetData();
      return null;
    }

    // Check if it's a new month - if so, reset spending but keep allocations
    const currentMonth = getCurrentMonthYear();
    if (data.monthYear !== currentMonth) {
      // Reset for new month
      const resetData: BudgetData = {
        ...data,
        monthYear: currentMonth,
        categories: {
          groceries: { allocated: data.categories.groceries.allocated, spent: 0 },
          eating_out: { allocated: data.categories.eating_out.allocated, spent: 0 },
          fun: { allocated: data.categories.fun.allocated, spent: 0 },
          misc: { allocated: data.categories.misc.allocated, spent: 0 },
        },
        transactions: [],
      };
      saveBudgetData(resetData);
      return resetData;
    }

    return data;
  } catch {
    return null;
  }
}

export function calculateSavingsAmount(
  income: number,
  mode: SavingsMode,
  value: number
): number {
  if (mode === 'percentage') {
    return Math.round(income * (value / 100));
  }
  return value;
}

export function getDiscretionaryIncome(data: BudgetData): number {
  const totalFixed = Object.values(data.fixedExpenses).reduce((a, b) => a + b, 0);
  return Math.max(0, data.income - data.tithing - data.savings.calculated - totalFixed);
}

export function createInitialBudget(
  income: number,
  fixedExpenses: BudgetData['fixedExpenses'],
  savingsInput: { mode: SavingsMode; value: number }
): BudgetData {
  const tithing = Math.round(income * 0.10);
  const savingsCalculated = calculateSavingsAmount(income, savingsInput.mode, savingsInput.value);
  const totalFixed = Object.values(fixedExpenses).reduce((a, b) => a + b, 0);
  const discretionary = Math.max(0, income - tithing - savingsCalculated - totalFixed);

  const categories = {
    groceries: { allocated: Math.round(discretionary * DEFAULT_ALLOCATIONS.groceries), spent: 0 },
    eating_out: { allocated: Math.round(discretionary * DEFAULT_ALLOCATIONS.eating_out), spent: 0 },
    fun: { allocated: Math.round(discretionary * DEFAULT_ALLOCATIONS.fun), spent: 0 },
    misc: { allocated: Math.round(discretionary * DEFAULT_ALLOCATIONS.misc), spent: 0 },
  };

  return {
    income,
    tithing,
    savings: {
      mode: savingsInput.mode,
      value: savingsInput.value,
      calculated: savingsCalculated,
    },
    fixedExpenses,
    categories,
    transactions: [],
    setupComplete: true,
    createdAt: new Date().toISOString(),
    monthYear: getCurrentMonthYear(),
  };
}

export function updateAllocations(
  data: BudgetData,
  newAllocations: Record<Category, number>
): BudgetData {
  const discretionary = getDiscretionaryIncome(data);

  const updatedCategories = {
    groceries: {
      allocated: Math.round(discretionary * newAllocations.groceries),
      spent: data.categories.groceries.spent
    },
    eating_out: {
      allocated: Math.round(discretionary * newAllocations.eating_out),
      spent: data.categories.eating_out.spent
    },
    fun: {
      allocated: Math.round(discretionary * newAllocations.fun),
      spent: data.categories.fun.spent
    },
    misc: {
      allocated: Math.round(discretionary * newAllocations.misc),
      spent: data.categories.misc.spent
    },
  };

  return {
    ...data,
    categories: updatedCategories,
    customAllocations: newAllocations,
  };
}

export function generateTransactionId(): string {
  return `txn_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
}
