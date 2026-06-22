import React, { useMemo, useState } from 'react';
import { IndianRupee, Plus, ReceiptText, Save, Trash2, WalletCards } from 'lucide-react';
import { useBudget } from '../hooks/useBudget';

const currency = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 2,
});

const today = () => new Date().toLocaleDateString('en-CA');

export const BudgetPanel: React.FC = () => {
  const {
    budget,
    expenses,
    isLoadingBudget,
    setBudget,
    isSavingBudget,
    addExpense,
    isAddingExpense,
    deleteExpense,
    isDeletingExpense,
  } = useBudget();
  const [budgetAmount, setBudgetAmount] = useState<string | null>(null);
  const [description, setDescription] = useState('');
  const [expenseAmount, setExpenseAmount] = useState('');
  const [expenseDate, setExpenseDate] = useState(today);

  const totalSpent = useMemo(
    () => expenses.reduce((sum, expense) => sum + Number(expense.amount), 0),
    [expenses],
  );
  const spentToday = useMemo(
    () => expenses
      .filter((expense) => expense.expense_date === today())
      .reduce((sum, expense) => sum + Number(expense.amount), 0),
    [expenses],
  );
  const totalBudget = Number(budget?.amount ?? 0);
  const remaining = totalBudget - totalSpent;
  const usedPercent = totalBudget > 0 ? Math.min((totalSpent / totalBudget) * 100, 100) : 0;

  const handleBudgetSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const amount = Number(budgetAmount ?? budget?.amount);
    if (!Number.isFinite(amount) || amount <= 0) return;
    await setBudget(amount);
  };

  const handleExpenseSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const amount = Number(expenseAmount);
    if (!description.trim() || !Number.isFinite(amount) || amount <= 0) return;
    await addExpense({ description: description.trim(), amount, expenseDate });
    setDescription('');
    setExpenseAmount('');
    setExpenseDate(today());
  };

  return (
    <section className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-2xl shadow-sm overflow-hidden">
      <div className="p-5 sm:p-6 border-b border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400">
            <WalletCards className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-black text-slate-900 dark:text-white">Monthly Room Budget</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">Shared expenses for {new Date().toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</p>
          </div>
        </div>
        <form onSubmit={handleBudgetSubmit} className="flex gap-2">
          <label className="relative flex-1 sm:w-44">
            <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="number"
              min="0.01"
              step="0.01"
              required
              value={budgetAmount ?? (budget ? String(budget.amount) : '')}
              onChange={(event) => setBudgetAmount(event.target.value)}
              placeholder="Set monthly budget"
              aria-label="Monthly budget"
              className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </label>
          <button disabled={isSavingBudget} className="px-3.5 py-2.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 disabled:opacity-60" aria-label="Save monthly budget">
            <Save className="w-4 h-4" />
          </button>
        </form>
      </div>

      {isLoadingBudget ? (
        <div className="p-8 text-center text-sm text-slate-400">Loading budget...</div>
      ) : (
        <div className="p-5 sm:p-6 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-xl bg-slate-50 dark:bg-slate-950 p-4 border border-slate-100 dark:border-slate-800">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Budget</p>
              <p className="mt-1 text-xl font-black text-slate-900 dark:text-white">{currency.format(totalBudget)}</p>
            </div>
            <div className="rounded-xl bg-rose-50/70 dark:bg-rose-950/20 p-4 border border-rose-100 dark:border-rose-900/30">
              <p className="text-[11px] font-bold uppercase tracking-wider text-rose-500">Spent this month</p>
              <p className="mt-1 text-xl font-black text-rose-600 dark:text-rose-400">{currency.format(totalSpent)}</p>
              <p className="text-[11px] text-rose-400 mt-1">Today: {currency.format(spentToday)}</p>
            </div>
            <div className={`rounded-xl p-4 border ${remaining < 0 ? 'bg-rose-50 dark:bg-rose-950/20 border-rose-100 dark:border-rose-900/30' : 'bg-emerald-50/70 dark:bg-emerald-950/20 border-emerald-100 dark:border-emerald-900/30'}`}>
              <p className={`text-[11px] font-bold uppercase tracking-wider ${remaining < 0 ? 'text-rose-500' : 'text-emerald-600'}`}>{remaining < 0 ? 'Over budget' : 'Remaining'}</p>
              <p className={`mt-1 text-xl font-black ${remaining < 0 ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-700 dark:text-emerald-400'}`}>{currency.format(Math.abs(remaining))}</p>
            </div>
          </div>

          <div>
            <div className="h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div className={`h-full rounded-full transition-all ${remaining < 0 ? 'bg-rose-500' : usedPercent > 80 ? 'bg-amber-500' : 'bg-emerald-500'}`} style={{ width: `${usedPercent}%` }} />
            </div>
            <div className="flex justify-between mt-1.5 text-[11px] text-slate-400">
              <span>{totalBudget > 0 ? `${Math.round((totalSpent / totalBudget) * 100)}% used` : 'Set a budget to begin'}</span>
              <span>{expenses.length} expense{expenses.length === 1 ? '' : 's'}</span>
            </div>
          </div>

          <div className="grid lg:grid-cols-5 gap-6">
            <form onSubmit={handleExpenseSubmit} className="lg:col-span-2 space-y-3">
              <h3 className="font-extrabold text-sm text-slate-900 dark:text-white flex items-center gap-2"><Plus className="w-4 h-4" /> Add an expense</h3>
              <input type="text" required maxLength={100} value={description} onChange={(event) => setDescription(event.target.value)} placeholder="What was it for?" className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500" />
              <div className="grid grid-cols-2 gap-2">
                <input type="number" required min="0.01" step="0.01" value={expenseAmount} onChange={(event) => setExpenseAmount(event.target.value)} placeholder="Amount" aria-label="Expense amount" className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500" />
                <input type="date" required value={expenseDate} onChange={(event) => setExpenseDate(event.target.value)} aria-label="Expense date" className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500" />
              </div>
              <button disabled={isAddingExpense} className="w-full py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-bold disabled:opacity-60">
                {isAddingExpense ? 'Adding...' : 'Add Expense'}
              </button>
            </form>

            <div className="lg:col-span-3">
              <h3 className="font-extrabold text-sm text-slate-900 dark:text-white flex items-center gap-2 mb-3"><ReceiptText className="w-4 h-4" /> This month</h3>
              {expenses.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-200 dark:border-slate-800 p-6 text-center text-xs text-slate-400">No expenses recorded this month.</div>
              ) : (
                <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                  {expenses.map((expense) => (
                    <div key={expense.id} className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800">
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-slate-800 dark:text-slate-200 truncate">{expense.description}</p>
                        <p className="text-[10px] text-slate-400">{new Date(`${expense.expense_date}T00:00:00`).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}{expense.profile?.name ? ` by ${expense.profile.name}` : ''}</p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-sm font-black text-rose-600 dark:text-rose-400">-{currency.format(Number(expense.amount))}</span>
                        <button type="button" disabled={isDeletingExpense} onClick={() => deleteExpense(expense.id)} className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 disabled:opacity-50" aria-label={`Remove ${expense.description}`}><Trash2 className="w-4 h-4" /></button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
