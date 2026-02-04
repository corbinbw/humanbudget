'use client';

import { useState } from 'react';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import { Category } from '@/lib/types';
import { CATEGORY_INFO } from '@/lib/constants';

interface TransactionFormProps {
  onSubmit: (amount: number, category: Category, note?: string) => void;
  onCancel: () => void;
}

export default function TransactionForm({ onSubmit, onCancel }: TransactionFormProps) {
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<Category>('groceries');
  const [note, setNote] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const value = parseFloat(amount);
    if (value > 0) {
      onSubmit(value, category, note || undefined);
    }
  };

  const categoryOptions = (Object.keys(CATEGORY_INFO) as Category[]).map((key) => ({
    value: key,
    label: `${CATEGORY_INFO[key].icon} ${CATEGORY_INFO[key].name}`,
  }));

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        label="Amount"
        type="number"
        prefix="$"
        placeholder="25.00"
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
        autoFocus
      />

      <Select
        label="Category"
        value={category}
        onChange={(e) => setCategory(e.target.value as Category)}
        options={categoryOptions}
      />

      <Input
        label="Note (optional)"
        type="text"
        placeholder="Dinner with friends"
        value={note}
        onChange={(e) => setNote(e.target.value)}
      />

      <div className="flex gap-3 pt-2">
        <Button type="button" variant="outline" onClick={onCancel} className="flex-1">
          Cancel
        </Button>
        <Button type="submit" className="flex-1" disabled={!amount || parseFloat(amount) <= 0}>
          Add Transaction
        </Button>
      </div>
    </form>
  );
}
