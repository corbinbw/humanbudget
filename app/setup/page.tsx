'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import Input from '@/components/ui/Input';
import { createInitialBudget, saveBudgetData, calculateSavingsAmount } from '@/lib/storage';
import { DEFAULT_ALLOCATIONS, CATEGORY_INFO } from '@/lib/constants';
import { Category, FixedExpenses, SavingsMode } from '@/lib/types';

type Step = 1 | 2 | 3 | 4;

export default function SetupPage() {
  const router = useRouter();
  const [step, setStep] = useState<Step>(1);

  // Form data
  const [income, setIncome] = useState<string>('');
  const [savingsMode, setSavingsMode] = useState<SavingsMode>('amount');
  const [savingsValue, setSavingsValue] = useState<string>('');
  const [fixedExpenses, setFixedExpenses] = useState<FixedExpenses>({
    rent: 0,
    utilities: 0,
    gas: 0,
    subscriptions: 0,
    other: 0,
  });

  const getIncomeValue = () => parseFloat(income) || 0;
  const getTithing = () => Math.round(getIncomeValue() * 0.10);
  const getSavingsAmount = () => {
    const value = parseFloat(savingsValue) || 0;
    return calculateSavingsAmount(getIncomeValue(), savingsMode, value);
  };
  const getTotalSetAside = () => getTithing() + getSavingsAmount();
  const getTotalFixed = () => Object.values(fixedExpenses).reduce((a, b) => a + b, 0);
  const getDiscretionary = () => {
    return Math.max(0, getIncomeValue() - getTotalSetAside() - getTotalFixed());
  };

  const handleIncomeSubmit = () => {
    if (getIncomeValue() > 0) {
      setStep(2);
    }
  };

  const handleSetAsideSubmit = () => {
    setStep(3);
  };

  const handleExpenseChange = (key: keyof FixedExpenses, value: string) => {
    setFixedExpenses((prev) => ({
      ...prev,
      [key]: parseFloat(value) || 0,
    }));
  };

  const handleExpensesSubmit = () => {
    setStep(4);
  };

  const handleConfirm = () => {
    const budgetData = createInitialBudget(
      getIncomeValue(),
      fixedExpenses,
      { mode: savingsMode, value: parseFloat(savingsValue) || 0 }
    );
    saveBudgetData(budgetData);
    router.push('/dashboard');
  };

  const renderStep1 = () => (
    <Card padding="lg">
      <div className="text-center mb-6">
        <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <span className="text-2xl">💰</span>
        </div>
        <h1 className="text-xl font-bold text-gray-900">What&apos;s your monthly income?</h1>
        <p className="text-gray-500 text-sm mt-1">After taxes, the money you actually receive</p>
      </div>

      <div className="mb-6">
        <Input
          type="number"
          prefix="$"
          placeholder="2000"
          value={income}
          onChange={(e) => setIncome(e.target.value)}
          className="text-2xl font-semibold text-center"
        />
      </div>

      <Button fullWidth size="lg" onClick={handleIncomeSubmit} disabled={!income || getIncomeValue() <= 0}>
        Continue
      </Button>

      <p className="text-xs text-gray-400 text-center mt-4">
        Step 1 of 4
      </p>
    </Card>
  );

  const renderStep2 = () => (
    <Card padding="lg">
      <div className="text-center mb-6">
        <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <span className="text-2xl">⛪</span>
        </div>
        <h1 className="text-xl font-bold text-gray-900">Set Aside First</h1>
        <p className="text-gray-500 text-sm mt-1">Money you&apos;re committing before spending</p>
      </div>

      {/* Tithing (fixed 10%) */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-1.5">
          Tithing (10%)
        </label>
        <div className="bg-purple-50 border border-purple-200 rounded-lg px-4 py-3 flex items-center justify-between">
          <span className="text-lg font-semibold text-purple-700">
            ${getTithing().toLocaleString()}
          </span>
          <span className="text-sm text-purple-500">
            10% of ${getIncomeValue().toLocaleString()}
          </span>
        </div>
      </div>

      {/* Savings with toggle */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-1.5">
          Savings
        </label>

        {/* Toggle buttons */}
        <div className="flex mb-3">
          <button
            type="button"
            onClick={() => setSavingsMode('amount')}
            className={`flex-1 py-2 px-4 text-sm font-medium rounded-l-lg border transition-colors ${
              savingsMode === 'amount'
                ? 'bg-blue-600 text-white border-blue-600'
                : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
            }`}
          >
            Amount ($)
          </button>
          <button
            type="button"
            onClick={() => setSavingsMode('percentage')}
            className={`flex-1 py-2 px-4 text-sm font-medium rounded-r-lg border-t border-r border-b transition-colors ${
              savingsMode === 'percentage'
                ? 'bg-blue-600 text-white border-blue-600'
                : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
            }`}
          >
            Percentage (%)
          </button>
        </div>

        {/* Savings input */}
        <Input
          type="number"
          prefix={savingsMode === 'amount' ? '$' : undefined}
          suffix={savingsMode === 'percentage' ? '%' : undefined}
          placeholder={savingsMode === 'amount' ? '300' : '15'}
          value={savingsValue}
          onChange={(e) => setSavingsValue(e.target.value)}
        />

        {savingsMode === 'percentage' && savingsValue && (
          <p className="text-sm text-gray-500 mt-1">
            = ${getSavingsAmount().toLocaleString()} per month
          </p>
        )}
      </div>

      {/* Summary */}
      <div className="bg-gray-50 rounded-lg p-4 mb-6">
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">Tithing</span>
          <span className="font-semibold text-gray-900">${getTithing().toLocaleString()}</span>
        </div>
        <div className="flex justify-between text-sm mt-2">
          <span className="text-gray-600">Savings</span>
          <span className="font-semibold text-gray-900">${getSavingsAmount().toLocaleString()}</span>
        </div>
        <div className="border-t border-gray-200 mt-3 pt-3">
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Total Set Aside</span>
            <span className="font-semibold text-purple-600">${getTotalSetAside().toLocaleString()}</span>
          </div>
          <div className="flex justify-between text-sm mt-1">
            <span className="text-gray-600">Remaining</span>
            <span className="font-semibold text-green-600">
              ${(getIncomeValue() - getTotalSetAside()).toLocaleString()}
            </span>
          </div>
        </div>
      </div>

      <div className="flex gap-3">
        <Button variant="outline" onClick={() => setStep(1)} className="flex-1">
          Back
        </Button>
        <Button onClick={handleSetAsideSubmit} className="flex-1">
          Continue
        </Button>
      </div>

      <p className="text-xs text-gray-400 text-center mt-4">
        Step 2 of 4
      </p>
    </Card>
  );

  const renderStep3 = () => (
    <Card padding="lg">
      <div className="text-center mb-6">
        <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <span className="text-2xl">🏠</span>
        </div>
        <h1 className="text-xl font-bold text-gray-900">What are your fixed expenses?</h1>
        <p className="text-gray-500 text-sm mt-1">Monthly bills you have to pay</p>
      </div>

      <div className="space-y-4 mb-6">
        <Input
          label="Rent / Housing"
          type="number"
          prefix="$"
          placeholder="800"
          value={fixedExpenses.rent || ''}
          onChange={(e) => handleExpenseChange('rent', e.target.value)}
        />
        <Input
          label="Utilities (WiFi, Phone, Electric)"
          type="number"
          prefix="$"
          placeholder="100"
          value={fixedExpenses.utilities || ''}
          onChange={(e) => handleExpenseChange('utilities', e.target.value)}
        />
        <Input
          label="Gas / Transportation"
          type="number"
          prefix="$"
          placeholder="100"
          value={fixedExpenses.gas || ''}
          onChange={(e) => handleExpenseChange('gas', e.target.value)}
        />
        <Input
          label="Subscriptions (Spotify, Netflix, etc.)"
          type="number"
          prefix="$"
          placeholder="30"
          value={fixedExpenses.subscriptions || ''}
          onChange={(e) => handleExpenseChange('subscriptions', e.target.value)}
        />
        <Input
          label="Other Fixed Costs"
          type="number"
          prefix="$"
          placeholder="0"
          value={fixedExpenses.other || ''}
          onChange={(e) => handleExpenseChange('other', e.target.value)}
        />
      </div>

      <div className="bg-gray-50 rounded-lg p-4 mb-6">
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">Total Fixed Expenses</span>
          <span className="font-semibold text-gray-900">${getTotalFixed().toLocaleString()}</span>
        </div>
        <div className="flex justify-between text-sm mt-2">
          <span className="text-gray-600">Already Set Aside</span>
          <span className="font-semibold text-purple-600">${getTotalSetAside().toLocaleString()}</span>
        </div>
        <div className="flex justify-between text-sm mt-2">
          <span className="text-gray-600">Remaining for Discretionary</span>
          <span className="font-semibold text-green-600">${getDiscretionary().toLocaleString()}</span>
        </div>
      </div>

      <div className="flex gap-3">
        <Button variant="outline" onClick={() => setStep(2)} className="flex-1">
          Back
        </Button>
        <Button onClick={handleExpensesSubmit} className="flex-1">
          Continue
        </Button>
      </div>

      <p className="text-xs text-gray-400 text-center mt-4">
        Step 3 of 4
      </p>
    </Card>
  );

  const renderStep4 = () => {
    const discretionary = getDiscretionary();
    const categories: Category[] = ['groceries', 'eating_out', 'fun', 'misc'];

    return (
      <Card padding="lg">
        <div className="text-center mb-6">
          <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-2xl">✨</span>
          </div>
          <h1 className="text-xl font-bold text-gray-900">Your Budget Breakdown</h1>
          <p className="text-gray-500 text-sm mt-1">Here&apos;s how we&apos;ll split your discretionary money</p>
        </div>

        {/* Set Aside Summary */}
        <div className="bg-purple-50 rounded-lg p-4 mb-4">
          <p className="text-sm text-purple-600 mb-2 font-medium">Set Aside Each Month</p>
          <div className="flex justify-between text-sm">
            <span className="text-purple-700">⛪ Tithing (10%)</span>
            <span className="font-semibold text-purple-700">${getTithing().toLocaleString()}</span>
          </div>
          <div className="flex justify-between text-sm mt-1">
            <span className="text-purple-700">💰 Savings {savingsMode === 'percentage' ? `(${savingsValue}%)` : ''}</span>
            <span className="font-semibold text-purple-700">${getSavingsAmount().toLocaleString()}</span>
          </div>
        </div>

        {/* Available for Spending */}
        <div className="bg-blue-50 rounded-lg p-4 mb-6">
          <div className="text-center">
            <p className="text-sm text-blue-600 mb-1">Available for Spending</p>
            <p className="text-3xl font-bold text-blue-700">${discretionary.toLocaleString()}</p>
            <p className="text-xs text-blue-500 mt-1">per month</p>
          </div>
        </div>

        <div className="space-y-3 mb-6">
          {categories.map((category) => {
            const info = CATEGORY_INFO[category];
            const allocation = DEFAULT_ALLOCATIONS[category];
            const amount = Math.round(discretionary * allocation);

            return (
              <div
                key={category}
                className={`flex items-center justify-between p-3 rounded-lg ${info.bgColor}`}
              >
                <div className="flex items-center gap-3">
                  <span className="text-xl">{info.icon}</span>
                  <div>
                    <p className={`font-medium ${info.color}`}>{info.name}</p>
                    <p className="text-xs text-gray-500">{Math.round(allocation * 100)}% of discretionary</p>
                  </div>
                </div>
                <p className={`font-semibold ${info.color}`}>${amount.toLocaleString()}</p>
              </div>
            );
          })}
        </div>

        <div className="flex gap-3">
          <Button variant="outline" onClick={() => setStep(3)} className="flex-1">
            Back
          </Button>
          <Button onClick={handleConfirm} className="flex-1">
            Start Tracking
          </Button>
        </div>

        <p className="text-xs text-gray-400 text-center mt-4">
          Step 4 of 4
        </p>
      </Card>
    );
  };

  return (
    <main className="min-h-screen flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        {step === 1 && renderStep1()}
        {step === 2 && renderStep2()}
        {step === 3 && renderStep3()}
        {step === 4 && renderStep4()}
      </div>
    </main>
  );
}
