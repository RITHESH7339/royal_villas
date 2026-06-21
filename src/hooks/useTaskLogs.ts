import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';
import { useRoom } from '../context/RoomContext';
import { useToast } from '../context/ToastContext';
import type { TaskLog } from '../types';

export const useTaskLogs = () => {
  const { room } = useRoom();
  const { showToast } = useToast();
  const queryClient = useQueryClient();

  const roomId = room?.id;

  // 1. Fetch Task Logs with Joined Tasks and Profiles
  const {
    data: taskLogs = [],
    isLoading: isLoadingLogs,
    error: logsError,
  } = useQuery<TaskLog[]>({
    queryKey: ['task_logs', roomId],
    queryFn: async () => {
      if (!roomId) return [];
      const { data, error } = await supabase
        .from('task_logs')
        .select(`
          id,
          room_id,
          task_id,
          completed_by,
          completed_at,
          notes,
          task:task_id (id, task_name, points),
          profile:completed_by (id, name)
        `)
        .eq('room_id', roomId)
        .order('completed_at', { ascending: false });

      if (error) throw error;
      return (data || []) as unknown as TaskLog[];
    },
    enabled: !!roomId,
  });

  // 2. Log Task Completion
  const logTaskMutation = useMutation({
    mutationFn: async ({
      task_id,
      completed_by,
      notes,
    }: {
      task_id: string;
      completed_by: string;
      notes?: string;
    }) => {
      if (!roomId) throw new Error('No active room found');
      const { data, error } = await supabase
        .from('task_logs')
        .insert({
          room_id: roomId,
          task_id,
          completed_by,
          notes: notes || null,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      // Invalidate queries so that dashboard, leaderboard, stats, and feed refresh
      queryClient.invalidateQueries({ queryKey: ['task_logs', roomId] });
      queryClient.invalidateQueries({ queryKey: ['leaderboard', roomId] });
      queryClient.invalidateQueries({ queryKey: ['stats', roomId] });
      queryClient.invalidateQueries({ queryKey: ['streaks', roomId] });
      showToast('Chore logged successfully!', 'success');
    },
    onError: (error: any) => {
      showToast('Failed to log chore: ' + error.message, 'error');
    },
  });

  // 3. Delete (Undo) Task Completion
  const deleteLogMutation = useMutation({
    mutationFn: async (logId: string) => {
      const { error } = await supabase
        .from('task_logs')
        .delete()
        .eq('id', logId);

      if (error) throw error;
      return logId;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['task_logs', roomId] });
      queryClient.invalidateQueries({ queryKey: ['leaderboard', roomId] });
      queryClient.invalidateQueries({ queryKey: ['stats', roomId] });
      queryClient.invalidateQueries({ queryKey: ['streaks', roomId] });
      showToast('Chore log undone.', 'info');
    },
    onError: (error: any) => {
      showToast('Failed to undo chore log: ' + error.message, 'error');
    },
  });

  return {
    taskLogs,
    isLoadingLogs,
    logsError,
    logTask: logTaskMutation.mutateAsync,
    isLoggingTask: logTaskMutation.isPending,
    deleteLog: deleteLogMutation.mutateAsync,
    isDeletingLog: deleteLogMutation.isPending,
  };
};
