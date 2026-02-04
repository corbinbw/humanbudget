import { BudgetData, Category } from './types';
import { CATEGORY_INFO } from './constants';
import { getDaysRemainingInMonth } from './storage';

export function getTotalFixedExpenses(data: BudgetData): number {
  return Object.values(data.fixedExpenses).reduce((a, b) => a + b, 0);
}

export function getDiscretionaryIncome(data: BudgetData): number {
  return data.income - data.tithing - data.savings.calculated - getTotalFixedExpenses(data);
}

export function getTotalAllocated(data: BudgetData): number {
  return Object.values(data.categories).reduce((sum, cat) => sum + cat.allocated, 0);
}

export function getTotalSpent(data: BudgetData): number {
  return Object.values(data.categories).reduce((sum, cat) => sum + cat.spent, 0);
}

export function getTotalRemaining(data: BudgetData): number {
  return getTotalAllocated(data) - getTotalSpent(data);
}

export function getCategoryRemaining(data: BudgetData, category: Category): number {
  const cat = data.categories[category];
  return cat.allocated - cat.spent;
}

export function getCategoryPercentUsed(data: BudgetData, category: Category): number {
  const cat = data.categories[category];
  if (cat.allocated === 0) return 0;
  return Math.min(100, (cat.spent / cat.allocated) * 100);
}

export function getPerDayBudget(data: BudgetData): number {
  const remaining = getTotalRemaining(data);
  const daysLeft = getDaysRemainingInMonth();
  return daysLeft > 0 ? remaining / daysLeft : 0;
}

// Human terms calculations
export function getHumanTerms(data: BudgetData): string[] {
  const terms: string[] = [];
  const daysLeft = getDaysRemainingInMonth();
  const totalRemaining = getTotalRemaining(data);

  // Per day budget
  const perDay = getPerDayBudget(data);
  if (perDay > 0) {
    terms.push(`You have $${perDay.toFixed(0)} per day for the next ${daysLeft} days`);
  }

  // Groceries-specific
  const groceriesRemaining = getCategoryRemaining(data, 'groceries');
  const groceryTrips = Math.floor(groceriesRemaining / CATEGORY_INFO.groceries.avgCost);
  if (groceryTrips > 0) {
    terms.push(`Your grocery budget covers about ${groceryTrips} more trips`);
  } else if (groceriesRemaining <= 0) {
    terms.push(`Grocery budget is spent - check the pantry!`);
  }

  // Eating out-specific
  const eatingOutRemaining = getCategoryRemaining(data, 'eating_out');
  const mealsOut = Math.floor(eatingOutRemaining / CATEGORY_INFO.eating_out.avgCost);
  if (mealsOut > 0) {
    terms.push(`You can eat out about ${mealsOut} more times this month`);
  } else if (eatingOutRemaining <= 0) {
    terms.push(`Eating out budget is spent - time to cook at home!`);
  }

  // Fun-specific
  const funRemaining = getCategoryRemaining(data, 'fun');
  const outings = Math.floor(funRemaining / CATEGORY_INFO.fun.avgCost);
  if (outings > 0) {
    terms.push(`Your fun budget covers about ${outings} social outings`);
  }

  // Overall status
  if (totalRemaining < 50) {
    terms.push(`Heads up: You're running low on discretionary funds`);
  } else if (totalRemaining > getDiscretionaryIncome(data) * 0.7) {
    terms.push(`Great job! You've spent less than 30% of your budget`);
  }

  return terms;
}

export function getPurchaseImpact(amount: number, data: BudgetData): string {
  const perDay = getPerDayBudget(data);
  if (perDay > 0) {
    const daysWorth = amount / perDay;
    if (daysWorth >= 1) {
      return `This purchase equals about ${daysWorth.toFixed(1)} days of your daily budget`;
    }
  }
  return '';
}
