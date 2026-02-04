'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import { useBudget } from '@/hooks/useBudget';
import { Category } from '@/lib/types';
import { CATEGORY_INFO, DEFAULT_ALLOCATIONS } from '@/lib/constants';

export default function SettingsPage() {
  const router = useRouter();
  const { data, isLoading, updateAllocations } = useBudget();
  const [allocations, setAllocations] = useState<Record<Category, number>>({
    groceries: 30,
    eating_out: 20,
    fun: 30,
    misc: 20,
  });
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!isLoading && !data?.setupComplete) {
      router.push('/');
    }
    // Initialize with current allocations from data
    if (!isLoading && data) {
      if (data.customAllocations) {
        setAllocations({
          groceries: Math.round(data.customAllocations.groceries * 100),
          eating_out: Math.round(data.customAllocations.eating_out * 100),
          fun: Math.round(data.customAllocations.fun * 100),
          misc: Math.round(data.customAllocations.misc * 100),
        });
      } else {
        setAllocations({
          groceries: Math.round(DEFAULT_ALLOCATIONS.groceries * 100),
          eating_out: Math.round(DEFAULT_ALLOCATIONS.eating_out * 100),
          fun: Math.round(DEFAULT_ALLOCATIONS.fun * 100),
          misc: Math.round(DEFAULT_ALLOCATIONS.misc * 100),
        });
      }
    }
  }, [isLoading, data, router]);

  if (isLoading || !data) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse text-gray-400">Loading...</div>
      </div>
    );
  }

  const total = Object.values(allocations).reduce((a, b) => a + b, 0);
  const isValid = total === 100;

  const handleSliderChange = (category: Category, value: number) => {
    setAllocations((prev) => ({
      ...prev,
      [category]: value,
    }));
    setSaveMessage(null);
  };

  const handleSave = () => {
    if (!isValid) return;

    setIsSaving(true);

    // Convert percentages to decimals
    const newAllocations: Record<Category, number> = {
      groceries: allocations.groceries / 100,
      eating_out: allocations.eating_out / 100,
      fun: allocations.fun / 100,
      misc: allocations.misc / 100,
    };

    updateAllocations(newAllocations);

    setSaveMessage('Settings saved!');
    setIsSaving(false);

    // Clear message after 2 seconds
    setTimeout(() => setSaveMessage(null), 2000);
  };

  const categories: Category[] = ['groceries', 'eating_out', 'fun', 'misc'];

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
            <h1 className="font-bold text-gray-900">Settings</h1>
          </div>
        </div>
      </header>

      <div className="max-w-lg mx-auto px-4 py-6 space-y-6">
        <Card padding="lg">
          <div className="mb-6">
            <h2 className="font-semibold text-gray-900 mb-1">Category Allocations</h2>
            <p className="text-sm text-gray-500">
              Adjust how your discretionary budget is split between categories.
              Percentages must total 100%.
            </p>
          </div>

          <div className="space-y-6">
            {categories.map((category) => {
              const info = CATEGORY_INFO[category];
              return (
                <div key={category}>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xl">{info.icon}</span>
                      <span className={`font-medium ${info.color}`}>{info.name}</span>
                    </div>
                    <span className="font-semibold text-gray-900">{allocations[category]}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    step="5"
                    value={allocations[category]}
                    onChange={(e) => handleSliderChange(category, parseInt(e.target.value))}
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                  />
                  <div className="flex justify-between text-xs text-gray-400 mt-1">
                    <span>0%</span>
                    <span>100%</span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Total indicator */}
          <div className={`mt-6 p-4 rounded-lg ${isValid ? 'bg-green-50' : 'bg-red-50'}`}>
            <div className="flex items-center justify-between">
              <span className={`font-medium ${isValid ? 'text-green-700' : 'text-red-700'}`}>
                Total
              </span>
              <span className={`font-bold text-lg ${isValid ? 'text-green-700' : 'text-red-700'}`}>
                {total}%
              </span>
            </div>
            {!isValid && (
              <p className="text-sm text-red-600 mt-1">
                {total < 100
                  ? `Add ${100 - total}% more to categories`
                  : `Remove ${total - 100}% from categories`}
              </p>
            )}
            {isValid && (
              <p className="text-sm text-green-600 mt-1 flex items-center gap-1">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                Allocations are balanced
              </p>
            )}
          </div>

          {/* Preview */}
          <div className="mt-6 p-4 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-600 mb-3">Preview of your new allocations:</p>
            <div className="space-y-2">
              {categories.map((category) => {
                const info = CATEGORY_INFO[category];
                const discretionary = data.income - data.tithing - data.savings.calculated -
                  Object.values(data.fixedExpenses).reduce((a, b) => a + b, 0);
                const amount = Math.round(discretionary * (allocations[category] / 100));

                return (
                  <div key={category} className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">
                      {info.icon} {info.name}
                    </span>
                    <span className="font-semibold text-gray-900">${amount.toLocaleString()}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Save button */}
          <div className="mt-6">
            {saveMessage && (
              <p className="text-sm text-green-600 text-center mb-3">{saveMessage}</p>
            )}
            <Button
              fullWidth
              size="lg"
              onClick={handleSave}
              disabled={!isValid || isSaving}
            >
              {isSaving ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        </Card>
      </div>
    </main>
  );
}
