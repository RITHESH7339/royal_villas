import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';
import { useRoom } from '../context/RoomContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import type { Task } from '../types';

export const useTasks = () => {
  const { room } = useRoom();
  const { user } = useAuth();
  const { showToast } = useToast();
  const queryClient = useQueryClient();

  const roomId = room?.id;

  // 1. Fetch Room Tasks
  const {
    data: tasks = [],
    isLoading: isLoadingTasks,
    error: tasksError,
  } = useQuery<Task[]>({
    queryKey: ['tasks', roomId],
    queryFn: async () => {
      if (!roomId) return [];
      const { data, error } = await supabase
        .from('tasks')
        .select('*')
        .eq('room_id', roomId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data || [];
    },
    enabled: !!roomId,
  });

  // 2. Create Task
  const createTaskMutation = useMutation({
    mutationFn: async ({ task_name, points }: { task_name: string; points: number }) => {
      if (!roomId || !user) throw new Error('Not authenticated or no room active');
      const { data, error } = await supabase
        .from('tasks')
        .insert({
          room_id: roomId,
          task_name,
          points,
          created_by: user.id,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks', roomId] });
      showToast('Task created successfully!', 'success');
    },
    onError: (error: any) => {
      showToast('Failed to create task: ' + error.message, 'error');
    },
  });

  // 3. Update Task
  const updateTaskMutation = useMutation({
    mutationFn: async ({ id, task_name, points }: { id: string; task_name: string; points: number }) => {
      const { data, error } = await supabase
        .from('tasks')
        .update({ task_name, points })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks', roomId] });
      showToast('Task updated successfully!', 'success');
    },
    onError: (error: any) => {
      showToast('Failed to update task: ' + error.message, 'error');
    },
  });

  // 4. Delete Task
  const deleteTaskMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('tasks')
        .delete()
        .eq('id', id);

      if (error) throw error;
      return id;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks', roomId] });
      showToast('Task deleted successfully!', 'success');
    },
    onError: (error: any) => {
      showToast('Failed to delete task: ' + error.message, 'error');
    },
  });

  return {
    tasks,
    isLoadingTasks,
    tasksError,
    createTask: createTaskMutation.mutateAsync,
    isCreatingTask: createTaskMutation.isPending,
    updateTask: updateTaskMutation.mutateAsync,
    isUpdatingTask: updateTaskMutation.isPending,
    deleteTask: deleteTaskMutation.mutateAsync,
    isDeletingTask: deleteTaskMutation.isPending,
  };
};
