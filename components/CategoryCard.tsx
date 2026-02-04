'use client';

import Card from '@/components/ui/Card';
import ProgressBar from '@/components/ui/ProgressBar';
import { Category, Transaction } from '@/lib/types';
import { CATEGORY_INFO } from '@/lib/constants';

interface CategoryCardProps {
  category: Category;
  allocated: number;
  spent: number;
  transactions: Transaction[];
  expanded: boolean;
  onToggle: () => void;
}

export default function CategoryCard({
  category,
  allocated,
  spent,
  transactions,
  expanded,
  onToggle,
}: CategoryCardProps) {
  const info = CATEGORY_INFO[category];
  const remaining = allocated - spent;
  const percentUsed = allocated > 0 ? (spent / allocated) * 100 : 0;

  const colorMap: Record<Category, 'green' | 'orange' | 'pink' | 'gray'> = {
    groceries: 'green',
    eating_out: 'orange',
    fun: 'pink',
    misc: 'gray',
  };

  return (
    <Card padding="none" className="hover:shadow-md transition-shadow overflow-hidden">
      <button
        onClick={onToggle}
        className="w-full p-4 text-left focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-inset"
      >
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <span className="text-xl">{info.icon}</span>
            <span className={`font-medium ${info.color}`}>{info.name}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className={`text-sm ${remaining < 0 ? 'text-red-600' : 'text-gray-500'}`}>
              ${remaining.toFixed(0)} left
            </span>
            <svg
              className={`w-4 h-4 text-gray-400 transition-transform ${expanded ? 'rotate-180' : ''}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </div>
        </div>

        <ProgressBar value={percentUsed} color={colorMap[category]} size="md" />

        <div className="flex justify-between mt-2 text-xs text-gray-500">
          <span>${spent.toFixed(0)} spent</span>
          <span>${allocated.toFixed(0)} budget</span>
        </div>
      </button>

      {/* Expanded transactions list */}
      {expanded && (
        <div className="border-t border-gray-100 bg-gray-50">
          <div className="px-4 py-2 text-xs font-medium text-gray-500 flex items-center gap-1">
            <span>Transactions ({transactions.length})</span>
          </div>
          {transactions.length === 0 ? (
            <div className="px-4 py-3 text-sm text-gray-400 text-center">
              No transactions yet
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {transactions.slice(0, 5).map((txn) => (
                <div key={txn.id} className="px-4 py-2 flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-900">
                      {txn.note || `${info.name} expense`}
                    </p>
                    <p className="text-xs text-gray-400">
                      {new Date(txn.date).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                      })}
                    </p>
                  </div>
                  <span className="text-sm font-medium text-red-600">
                    -${txn.amount.toFixed(2)}
                  </span>
                </div>
              ))}
              {transactions.length > 5 && (
                <div className="px-4 py-2 text-xs text-gray-400 text-center">
                  +{transactions.length - 5} more
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </Card>
  );
}
