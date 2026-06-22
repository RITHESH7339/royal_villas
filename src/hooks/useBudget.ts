import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../context/AuthContext';
import { useRoom } from '../context/RoomContext';
import { useToast } from '../context/ToastContext';
import { supabase } from '../lib/supabase';
import type { Expense, MonthlyBudget } from '../types';

const toDateString = (date: Date) => date.toLocaleDateString('en-CA');

export const useBudget = () => {
  const { room } = useRoom();
  const { user } = useAuth();
  const { showToast } = useToast();
  const queryClient = useQueryClient();
  const roomId = room?.id;

  const now = new Date();
  const monthStart = toDateString(new Date(now.getFullYear(), now.getMonth(), 1));
  const nextMonthStart = toDateString(new Date(now.getFullYear(), now.getMonth() + 1, 1));
  const queryKey = ['budget', roomId, monthStart];

  const { data: budget = null, isLoading: isLoadingBudget } = useQuery<MonthlyBudget | null>({
    queryKey: [...queryKey, 'amount'],
    queryFn: async () => {
      if (!roomId) return null;
      const { data, error } = await supabase
        .from('monthly_budgets')
        .select('*')
        .eq('room_id', roomId)
        .eq('month_start', monthStart)
        .maybeSingle();

      if (error) throw error;
      return data as MonthlyBudget | null;
    },
    enabled: !!roomId,
  });

  const { data: expenses = [], isLoading: isLoadingExpenses } = useQuery<Expense[]>({
    queryKey: [...queryKey, 'expenses'],
    queryFn: async () => {
      if (!roomId) return [];
      const { data, error } = await supabase
        .from('expenses')
        .select('*, profile:added_by (id, name)')
        .eq('room_id', roomId)
        .gte('expense_date', monthStart)
        .lt('expense_date', nextMonthStart)
        .order('expense_date', { ascending: false })
        .order('created_at', { ascending: false });

      if (error) throw error;
      return (data || []) as unknown as Expense[];
    },
    enabled: !!roomId,
  });

  const setBudgetMutation = useMutation({
    mutationFn: async (amount: number) => {
      if (!roomId || !user) throw new Error('No active room found');
      const { error } = await supabase.from('monthly_budgets').upsert(
        {
          room_id: roomId,
          month_start: monthStart,
          amount,
          created_by: user.id,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'room_id,month_start' },
      );
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey });
      showToast('Monthly budget saved.', 'success');
    },
    onError: (error: Error) => showToast(`Could not save budget: ${error.message}`, 'error'),
  });

  const addExpenseMutation = useMutation({
    mutationFn: async ({ description, amount, expenseDate }: { description: string; amount: number; expenseDate: string }) => {
      if (!roomId || !user) throw new Error('No active room found');
      const { error } = await supabase.from('expenses').insert({
        room_id: roomId,
        description,
        amount,
        expense_date: expenseDate,
        added_by: user.id,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey });
      showToast('Expense added.', 'success');
    },
    onError: (error: Error) => showToast(`Could not add expense: ${error.message}`, 'error'),
  });

  const deleteExpenseMutation = useMutation({
    mutationFn: async (expenseId: string) => {
      const { error } = await supabase.from('expenses').delete().eq('id', expenseId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey });
      showToast('Expense removed.', 'info');
    },
    onError: (error: Error) => showToast(`Could not remove expense: ${error.message}`, 'error'),
  });

  return {
    budget,
    expenses,
    isLoadingBudget: isLoadingBudget || isLoadingExpenses,
    setBudget: setBudgetMutation.mutateAsync,
    isSavingBudget: setBudgetMutation.isPending,
    addExpense: addExpenseMutation.mutateAsync,
    isAddingExpense: addExpenseMutation.isPending,
    deleteExpense: deleteExpenseMutation.mutateAsync,
    isDeletingExpense: deleteExpenseMutation.isPending,
  };
};
