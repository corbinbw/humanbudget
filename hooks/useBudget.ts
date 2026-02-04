'use client';

import { useState, useEffect, useCallback } from 'react';
import { BudgetData, Transaction, Category } from '@/lib/types';
import {
  loadBudgetData,
  saveBudgetData,
  clearBudgetData,
  generateTransactionId,
  getCurrentMonthYear,
  updateAllocations as updateAllocationsStorage,
} from '@/lib/storage';

export function useBudget() {
  const [data, setData] = useState<BudgetData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Load data on mount
  useEffect(() => {
    const loaded = loadBudgetData();
    setData(loaded);
    setIsLoading(false);
  }, []);

  // Save budget data
  const saveBudget = useCallback((newData: BudgetData) => {
    setData(newData);
    saveBudgetData(newData);
  }, []);

  // Add a transaction
  const addTransaction = useCallback(
    (amount: number, category: Category, note?: string) => {
      if (!data) return;

      const transaction: Transaction = {
        id: generateTransactionId(),
        amount,
        category,
        note,
        date: new Date().toISOString(),
      };

      const newData: BudgetData = {
        ...data,
        categories: {
          ...data.categories,
          [category]: {
            ...data.categories[category],
            spent: data.categories[category].spent + amount,
          },
        },
        transactions: [transaction, ...data.transactions],
      };

      saveBudget(newData);
    },
    [data, saveBudget]
  );

  // Delete a transaction
  const deleteTransaction = useCallback(
    (transactionId: string) => {
      if (!data) return;

      const transaction = data.transactions.find((t) => t.id === transactionId);
      if (!transaction) return;

      const newData: BudgetData = {
        ...data,
        categories: {
          ...data.categories,
          [transaction.category]: {
            ...data.categories[transaction.category],
            spent: Math.max(0, data.categories[transaction.category].spent - transaction.amount),
          },
        },
        transactions: data.transactions.filter((t) => t.id !== transactionId),
      };

      saveBudget(newData);
    },
    [data, saveBudget]
  );

  // Update category allocation
  const updateAllocation = useCallback(
    (category: Category, amount: number) => {
      if (!data) return;

      const newData: BudgetData = {
        ...data,
        categories: {
          ...data.categories,
          [category]: {
            ...data.categories[category],
            allocated: amount,
          },
        },
      };

      saveBudget(newData);
    },
    [data, saveBudget]
  );

  // Update all category allocations at once
  const updateAllocations = useCallback(
    (newAllocations: Record<Category, number>) => {
      if (!data) return;

      const updatedData = updateAllocationsStorage(data, newAllocations);
      saveBudget(updatedData);
    },
    [data, saveBudget]
  );

  // Reset all data
  const resetBudget = useCallback(() => {
    clearBudgetData();
    setData(null);
  }, []);

  return {
    data,
    isLoading,
    isSetupComplete: data?.setupComplete ?? false,
    saveBudget,
    addTransaction,
    deleteTransaction,
    updateAllocation,
    updateAllocations,
    resetBudget,
  };
}
