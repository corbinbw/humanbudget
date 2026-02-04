'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import { useBudget } from '@/hooks/useBudget';
import { Category } from '@/lib/types';
import { CATEGORY_INFO } from '@/lib/constants';

export default function HistoryPage() {
  const router = useRouter();
  const { data, isLoading, deleteTransaction } = useBudget();
  const [filter, setFilter] = useState<Category | 'all'>('all');
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  useEffect(() => {
    if (!isLoading && !data?.setupComplete) {
      router.push('/');
    }
  }, [isLoading, data, router]);

  if (isLoading || !data) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse text-gray-400">Loading...</div>
      </div>
    );
  }

  const filteredTransactions = filter === 'all'
    ? data.transactions
    : data.transactions.filter((t) => t.category === filter);

  const handleDelete = (id: string) => {
    deleteTransaction(id);
    setDeleteConfirm(null);
  };

  const categories: (Category | 'all')[] = ['all', 'groceries', 'eating_out', 'fun', 'misc'];

  return (
    <main className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-10">
        <div className="max-w-lg mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/dashboard">
              <Button variant="ghost" size="sm">
                ← Back
              </Button>
            </Link>
            <h1 className="font-bold text-gray-900">Transaction History</h1>
          </div>
        </div>
      </header>

      <div className="max-w-lg mx-auto px-4 py-6">
        {/* Filter */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setFilter(cat)}
              className={`px-3 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                filter === cat
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {cat === 'all' ? 'All' : `${CATEGORY_INFO[cat].icon} ${CATEGORY_INFO[cat].name}`}
            </button>
          ))}
        </div>

        {/* Transactions List */}
        {filteredTransactions.length === 0 ? (
          <Card padding="lg" className="text-center">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-3xl">📋</span>
            </div>
            <h2 className="font-semibold text-gray-900 mb-2">No transactions yet</h2>
            <p className="text-gray-500 text-sm mb-4">
              {filter === 'all'
                ? 'Start logging your spending to track your budget'
                : `No ${CATEGORY_INFO[filter].name.toLowerCase()} transactions yet`}
            </p>
            <Link href="/dashboard">
              <Button>Go to Dashboard</Button>
            </Link>
          </Card>
        ) : (
          <Card padding="none">
            <div className="divide-y divide-gray-100">
              {filteredTransactions.map((txn) => {
                const info = CATEGORY_INFO[txn.category];
                const isConfirmingDelete = deleteConfirm === txn.id;

                return (
                  <div
                    key={txn.id}
                    className="flex items-center justify-between p-4 hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-full ${info.bgColor} flex items-center justify-center`}>
                        <span className="text-lg">{info.icon}</span>
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">
                          {txn.note || `${info.name} expense`}
                        </p>
                        <p className="text-xs text-gray-500">
                          {new Date(txn.date).toLocaleDateString('en-US', {
                            weekday: 'short',
                            month: 'short',
                            day: 'numeric',
                          })}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="font-semibold text-red-600">-${txn.amount.toFixed(2)}</span>

                      {isConfirmingDelete ? (
                        <div className="flex gap-1">
                          <button
                            onClick={() => handleDelete(txn.id)}
                            className="px-2 py-1 bg-red-600 text-white text-xs rounded hover:bg-red-700"
                          >
                            Delete
                          </button>
                          <button
                            onClick={() => setDeleteConfirm(null)}
                            className="px-2 py-1 bg-gray-200 text-gray-700 text-xs rounded hover:bg-gray-300"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => setDeleteConfirm(txn.id)}
                          className="p-1.5 text-gray-400 hover:text-red-600 transition-colors"
                          title="Delete"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                            />
                          </svg>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        )}

        {/* Summary */}
        {filteredTransactions.length > 0 && (
          <div className="mt-6 text-center text-sm text-gray-500">
            {filteredTransactions.length} transaction{filteredTransactions.length !== 1 ? 's' : ''} •{' '}
            Total: ${filteredTransactions.reduce((sum, t) => sum + t.amount, 0).toFixed(2)}
          </div>
        )}
      </div>
    </main>
  );
}
