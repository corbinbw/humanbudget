'use client';

import Card from '@/components/ui/Card';
import { BudgetData } from '@/lib/types';
import { getHumanTerms } from '@/lib/calculations';

interface HumanTermsProps {
  data: BudgetData;
}

export default function HumanTerms({ data }: HumanTermsProps) {
  const terms = getHumanTerms(data);

  if (terms.length === 0) return null;

  return (
    <Card padding="md" className="bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-100">
      <div className="flex items-center gap-2 mb-3">
        <span className="text-lg">💡</span>
        <h3 className="font-semibold text-gray-900">In Human Terms</h3>
      </div>
      <ul className="space-y-2">
        {terms.map((term, index) => (
          <li key={index} className="flex items-start gap-2 text-sm text-gray-700">
            <span className="text-blue-500 mt-0.5">•</span>
            <span>{term}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}
