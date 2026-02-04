'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import Modal from '@/components/ui/Modal';
import CategoryCard from '@/components/CategoryCard';
import HumanTerms from '@/components/HumanTerms';
import TransactionForm from '@/components/TransactionForm';
import { useBudget } from '@/hooks/useBudget';
import { Category } from '@/lib/types';
import { getTotalRemaining, getPerDayBudget } from '@/lib/calculations';
import { getDaysRemainingInMonth } from '@/lib/storage';
import { CATEGORY_INFO } from '@/lib/constants';

export default function DashboardPage() {
  const router = useRouter();
  const { data, isLoading, addTransaction, resetBudget } = useBudget();
  const [showTransactionModal, setShowTransactionModal] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [expandedCategory, setExpandedCategory] = useState<Category | null>(null);

  useEffect(() => {
    if (!isLoading && !data?.setupComplete) {
      router.push('/');
    }
    // If old data doesn't have new category fields, redirect to setup
    if (!isLoading && data && (data.tithing === undefined || data.categories.groceries === undefined)) {
      router.push('/');
    }
  }, [isLoading, data, router]);

  if (isLoading || !data || data.tithing === undefined || data.categories.groceries === undefined) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse text-gray-400">Loading...</div>
      </div>
    );
  }

  const totalRemaining = getTotalRemaining(data);
  const perDayBudget = getPerDayBudget(data);
  const daysLeft = getDaysRemainingInMonth();

  const handleAddTransaction = (amount: number, category: Category, note?: string) => {
    addTransaction(amount, category, note);
    setShowTransactionModal(false);
  };

  const handleReset = () => {
    resetBudget();
    router.push('/');
  };

  const handleCategoryToggle = (category: Category) => {
    setExpandedCategory(expandedCategory === category ? null : category);
  };

  const getTransactionsForCategory = (category: Category) => {
    return data.transactions.filter((t) => t.category === category);
  };

  const categories: Category[] = ['groceries', 'eating_out', 'fun', 'misc'];

  return (
    <main className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-10">
        <div className="max-w-lg mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="font-bold text-gray-900">HumanBudget</h1>
          <div className="flex items-center gap-2">
            <Link href="/settings">
              <Button variant="ghost" size="sm">
                Settings
              </Button>
            </Link>
            <Link href="/history">
              <Button variant="ghost" size="sm">
                History
              </Button>
            </Link>
            <Button variant="ghost" size="sm" onClick={() => setShowResetConfirm(true)}>
              Reset
            </Button>
          </div>
        </div>
      </header>

      <div className="max-w-lg mx-auto px-4 py-6 space-y-6">
        {/* Main Balance Card */}
        <Card padding="lg" className="text-center bg-gradient-to-br from-green-50 to-emerald-50 border-green-100">
          <p className="text-sm text-green-600 mb-1">Total Remaining</p>
          <p className={`text-4xl font-bold ${totalRemaining < 0 ? 'text-red-600' : 'text-green-700'}`}>
            ${totalRemaining.toFixed(0)}
          </p>
          <p className="text-sm text-green-600 mt-2">
            ${perDayBudget.toFixed(0)}/day for {daysLeft} days
          </p>
        </Card>

        {/* Set Aside Info */}
        <div className="grid grid-cols-2 gap-3">
          <Card padding="sm" className="bg-purple-50 border-purple-100">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-sm">⛪</span>
              <span className="text-xs text-purple-600 font-medium">Tithing</span>
            </div>
            <p className="text-lg font-bold text-purple-700">${data.tithing.toLocaleString()}</p>
            <p className="text-xs text-purple-500">10% of income</p>
          </Card>
          <Card padding="sm" className="bg-blue-50 border-blue-100">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-sm">💰</span>
              <span className="text-xs text-blue-600 font-medium">Savings</span>
            </div>
            <p className="text-lg font-bold text-blue-700">${data.savings.calculated.toLocaleString()}</p>
            <p className="text-xs text-blue-500">
              {data.savings.mode === 'percentage'
                ? `${data.savings.value}% of income`
                : 'Fixed amount'}
            </p>
          </Card>
        </div>

        {/* Human Terms */}
        <HumanTerms data={data} />

        {/* Category Cards */}
        <div>
          <h2 className="font-semibold text-gray-900 mb-3">Budget Categories</h2>
          <p className="text-xs text-gray-500 mb-3">Tap a category to see transactions</p>
          <div className="space-y-3">
            {categories.map((category) => (
              <CategoryCard
                key={category}
                category={category}
                allocated={data.categories[category].allocated}
                spent={data.categories[category].spent}
                transactions={getTransactionsForCategory(category)}
                expanded={expandedCategory === category}
                onToggle={() => handleCategoryToggle(category)}
              />
            ))}
          </div>
        </div>

        {/* Recent Transactions */}
        {data.transactions.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-semibold text-gray-900">Recent Transactions</h2>
              <Link href="/history" className="text-sm text-blue-600 hover:text-blue-700">
                View all
              </Link>
            </div>
            <Card padding="sm">
              <div className="divide-y divide-gray-100">
                {data.transactions.slice(0, 3).map((txn) => (
                  <div key={txn.id} className="flex items-center justify-between py-3 first:pt-0 last:pb-0">
                    <div className="flex items-center gap-3">
                      <span className="text-lg">{CATEGORY_INFO[txn.category].icon}</span>
                      <div>
                        <p className="font-medium text-gray-900">
                          {txn.note || CATEGORY_INFO[txn.category].name}
                        </p>
                        <p className="text-xs text-gray-500">
                          {new Date(txn.date).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                          })}
                        </p>
                      </div>
                    </div>
                    <span className="font-semibold text-red-600">-${txn.amount.toFixed(2)}</span>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        )}

        {/* Add Transaction Button */}
        <Button fullWidth size="lg" onClick={() => setShowTransactionModal(true)}>
          + Add Transaction
        </Button>
      </div>

      {/* Transaction Modal */}
      <Modal
        isOpen={showTransactionModal}
        onClose={() => setShowTransactionModal(false)}
        title="Add Transaction"
      >
        <TransactionForm
          onSubmit={handleAddTransaction}
          onCancel={() => setShowTransactionModal(false)}
        />
      </Modal>

      {/* Reset Confirmation Modal */}
      <Modal
        isOpen={showResetConfirm}
        onClose={() => setShowResetConfirm(false)}
        title="Reset Budget"
        size="sm"
      >
        <p className="text-gray-600 mb-6">
          Are you sure you want to reset? This will delete all your budget data and transactions.
        </p>
        <div className="flex gap-3">
          <Button variant="outline" onClick={() => setShowResetConfirm(false)} className="flex-1">
            Cancel
          </Button>
          <Button variant="danger" onClick={handleReset} className="flex-1">
            Reset
          </Button>
        </div>
      </Modal>
    </main>
  );
}
