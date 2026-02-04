import { CategoryInfo, Category } from './types';

export const CATEGORY_INFO: Record<Category, CategoryInfo> = {
  groceries: {
    name: 'Groceries',
    color: 'text-green-600',
    bgColor: 'bg-green-100',
    icon: '🛒',
    avgCost: 50,
    unit: 'grocery trips',
  },
  eating_out: {
    name: 'Eating Out',
    color: 'text-orange-600',
    bgColor: 'bg-orange-100',
    icon: '🍽️',
    avgCost: 15,
    unit: 'meals out',
  },
  fun: {
    name: 'Fun',
    color: 'text-pink-600',
    bgColor: 'bg-pink-100',
    icon: '🎉',
    avgCost: 30,
    unit: 'outings',
  },
  misc: {
    name: 'Misc',
    color: 'text-gray-600',
    bgColor: 'bg-gray-100',
    icon: '📦',
    avgCost: 20,
    unit: 'purchases',
  },
};

// Default allocation percentages for discretionary income
export const DEFAULT_ALLOCATIONS: Record<Category, number> = {
  groceries: 0.30,    // 30%
  eating_out: 0.20,   // 20%
  fun: 0.30,          // 30%
  misc: 0.20,         // 20%
};

export const STORAGE_KEY = 'humanbudget_data';
