import React, { useState } from 'react';
import { useRoom } from '../context/RoomContext';
import { useTasks } from '../hooks/useTasks';
import { useTaskLogs } from '../hooks/useTaskLogs';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { 
  Plus, 
  Trash2, 
  Edit3, 
  UserCheck, 
  X, 
  Check, 
  Info
} from 'lucide-react';

export const Tasks: React.FC = () => {
  const { members } = useRoom();
  const { tasks, isCreatingTask, createTask, updateTask, deleteTask } = useTasks();
  const { logTask, isLoggingTask } = useTaskLogs();

  // Filter tab state
  const [activeTab, setActiveTab] = useState<'all' | 'rewards' | 'penalties'>('all');

  // Modals visibility states
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [isLogModalOpen, setIsLogModalOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  // Form states for Add/Edit Task
  const [editingTask, setEditingTask] = useState<any | null>(null); // null means adding
  const [taskFormName, setTaskFormName] = useState('');
  const [taskFormPoints, setTaskFormPoints] = useState(5);
  const [taskFormType, setTaskFormType] = useState<'reward' | 'penalty'>('reward');

  // Form states for Log Completion
  const [activeLogTask, setActiveLogTask] = useState<any | null>(null);
  const [logMemberId, setLogMemberId] = useState('');
  const [logNotes, setLogNotes] = useState('');

  // Delete selection state
  const [deleteTaskId, setDeleteTaskId] = useState<string | null>(null);

  // Filtered tasks
  const filteredTasks = tasks.filter((t) => {
    if (activeTab === 'rewards') return t.points >= 0;
    if (activeTab === 'penalties') return t.points < 0;
    return true;
  });

  // Open task form for creating
  const openAddTask = () => {
    setEditingTask(null);
    setTaskFormName('');
    setTaskFormPoints(5);
    setTaskFormType('reward');
    setIsTaskModalOpen(true);
  };

  // Open task form for editing
  const openEditTask = (task: any, e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent opening log modal
    setEditingTask(task);
    setTaskFormName(task.task_name);
    setTaskFormPoints(Math.abs(task.points));
    setTaskFormType(task.points >= 0 ? 'reward' : 'penalty');
    setIsTaskModalOpen(true);
  };

  // Submit Add/Edit Form
  const handleTaskSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskFormName.trim()) return;

    const computedPoints = taskFormType === 'penalty' ? -Math.abs(taskFormPoints) : Math.abs(taskFormPoints);

    if (editingTask) {
      await updateTask({ id: editingTask.id, task_name: taskFormName.trim(), points: computedPoints });
    } else {
      await createTask({ task_name: taskFormName.trim(), points: computedPoints });
    }
    setIsTaskModalOpen(false);
  };

  // Open delete confirmation
  const openDeleteConfirm = (id: string, e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent opening log modal
    setDeleteTaskId(id);
    setIsDeleteOpen(true);
  };

  const handleDelete = async () => {
    if (deleteTaskId) {
      await deleteTask(deleteTaskId);
      setDeleteTaskId(null);
      setIsDeleteOpen(false);
    }
  };

  // Open log task modal
  const openLogModal = (task: any) => {
    setActiveLogTask(task);
    setLogMemberId(members[0]?.id || '');
    setLogNotes('');
    setIsLogModalOpen(true);
  };

  // Submit Log completion
  const handleLogSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeLogTask || !logMemberId) return;

    await logTask({
      task_id: activeLogTask.id,
      completed_by: logMemberId,
      notes: logNotes.trim(),
    });
    setIsLogModalOpen(false);
  };

  return (
    <div className="space-y-6 pb-6">
      
      {/* Header bar */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
            Chore Management
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-0.5">
            Log chore completions or configure rewards and penalties.
          </p>
        </div>
        <button
          onClick={openAddTask}
          className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 dark:bg-brand-500 dark:hover:bg-brand-600 text-white font-semibold text-sm shadow-md active:scale-98 transition-all shrink-0 cursor-pointer"
        >
          <Plus className="w-4.5 h-4.5" />
          <span className="hidden sm:inline">Add Task</span>
        </button>
      </div>

      {/* Tabs Menu */}
      <div className="flex border-b border-slate-200 dark:border-slate-800">
        <button
          onClick={() => setActiveTab('all')}
          className={`px-4 py-2 text-sm font-semibold border-b-2 transition-all cursor-pointer ${
            activeTab === 'all'
              ? 'border-brand-600 text-brand-600 dark:border-brand-400 dark:text-brand-400'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          All Tasks ({tasks.length})
        </button>
        <button
          onClick={() => setActiveTab('rewards')}
          className={`px-4 py-2 text-sm font-semibold border-b-2 transition-all cursor-pointer ${
            activeTab === 'rewards'
              ? 'border-brand-600 text-brand-600 dark:border-brand-400 dark:text-brand-400'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          Rewards (+)
        </button>
        <button
          onClick={() => setActiveTab('penalties')}
          className={`px-4 py-2 text-sm font-semibold border-b-2 transition-all cursor-pointer ${
            activeTab === 'penalties'
              ? 'border-brand-600 text-brand-600 dark:border-brand-400 dark:text-brand-400'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          Penalties (-)
        </button>
      </div>

      {/* Chores Grid List */}
      {filteredTasks.length > 0 ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredTasks.map((task) => {
            const isNegative = task.points < 0;
            return (
              <div
                key={task.id}
                onClick={() => openLogModal(task)}
                className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 p-5 rounded-2xl hover:border-brand-500/40 dark:hover:border-brand-500/40 hover:shadow-md cursor-pointer transition-all duration-200 flex flex-col justify-between group relative overflow-hidden"
              >
                {/* Visual side accent border */}
                <div className={`absolute top-0 bottom-0 left-0 w-1 ${isNegative ? 'bg-rose-500' : 'bg-brand-500'}`} />
                
                <div>
                  <div className="flex justify-between items-start gap-4">
                    <h3 className="font-extrabold text-slate-950 dark:text-white leading-tight group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors">
                      {task.task_name}
                    </h3>
                    
                    <span className={`text-xs font-black px-2.5 py-1 rounded-lg shrink-0 ${
                      isNegative 
                        ? 'bg-rose-50 text-rose-600 dark:bg-rose-950/30 dark:text-rose-400' 
                        : 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/30 dark:text-emerald-400'
                    }`}>
                      {task.points >= 0 ? '+' : ''}{task.points} pts
                    </span>
                  </div>
                </div>

                <div className="mt-6 flex items-center justify-between gap-4">
                  <span className="inline-flex items-center gap-1 text-[11px] text-brand-600 dark:text-brand-400 font-bold bg-brand-50 dark:bg-brand-950/40 px-2 py-0.8 rounded-lg">
                    <UserCheck className="w-3.5 h-3.5" />
                    <span>Log Completion</span>
                  </span>

                  {/* Actions buttons */}
                  <div className="flex items-center gap-1.5 opacity-80 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={(e) => openEditTask(task, e)}
                      className="p-2 rounded-xl text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
                      title="Edit Chore"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={(e) => openDeleteConfirm(task.id, e)}
                      className="p-2 rounded-xl text-slate-400 hover:text-rose-600 dark:text-slate-500 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-all"
                      title="Delete Chore"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

              </div>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-16 bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800 rounded-2xl text-slate-500 dark:text-slate-400">
          <Info className="w-8 h-8 mx-auto text-slate-300 dark:text-slate-700 mb-2" />
          <p className="text-sm font-semibold">No chores found for this tab.</p>
          <p className="text-xs text-slate-400 mt-1">Create a new chore by tapping the Add Task button.</p>
        </div>
      )}

      {/* Confirmation delete modal */}
      <ConfirmDialog
        isOpen={isDeleteOpen}
        title="Delete Chore"
        message="Are you sure you want to delete this chore? This will remove the chore option from the list. Logged completions of this chore will be preserved but the chore option will be deleted."
        confirmText="Confirm Delete"
        cancelText="Keep Chore"
        onConfirm={handleDelete}
        onCancel={() => {
          setDeleteTaskId(null);
          setIsDeleteOpen(false);
        }}
      />

      {/* Modal: Create/Edit Task */}
      {isTaskModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setIsTaskModalOpen(false)} />
          
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-md shadow-xl p-6 z-10 animate-scale-in">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-black text-slate-900 dark:text-white">
                {editingTask ? 'Edit Task Config' : 'Add New Task'}
              </h3>
              <button onClick={() => setIsTaskModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleTaskSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Chore Name
                </label>
                <input
                  type="text"
                  required
                  value={taskFormName}
                  onChange={(e) => setTaskFormName(e.target.value)}
                  className="block w-full px-3.5 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-950 dark:text-slate-50 focus:outline-none focus:ring-2 focus:ring-brand-500 text-sm"
                  placeholder="e.g. Wash Dishes, Clean Kitchen"
                />
              </div>

              {/* Type Switch Selector */}
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Task Category
                </label>
                <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 dark:bg-slate-950 border border-slate-200/50 dark:border-slate-800 rounded-xl">
                  <button
                    type="button"
                    onClick={() => setTaskFormType('reward')}
                    className={`py-1.5 rounded-lg text-xs font-bold transition-all ${
                      taskFormType === 'reward'
                        ? 'bg-white dark:bg-slate-800 text-emerald-600 dark:text-emerald-400 shadow-sm'
                        : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                    }`}
                  >
                    Reward Chore (+)
                  </button>
                  <button
                    type="button"
                    onClick={() => setTaskFormType('penalty')}
                    className={`py-1.5 rounded-lg text-xs font-bold transition-all ${
                      taskFormType === 'penalty'
                        ? 'bg-white dark:bg-slate-800 text-rose-600 dark:text-rose-400 shadow-sm'
                        : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                    }`}
                  >
                    Penalty Chore (-)
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Point Value
                </label>
                <input
                  type="number"
                  required
                  min={1}
                  max={100}
                  value={taskFormPoints}
                  onChange={(e) => setTaskFormPoints(parseInt(e.target.value) || 0)}
                  className="block w-full px-3.5 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-950 dark:text-slate-50 focus:outline-none focus:ring-2 focus:ring-brand-500 text-sm"
                />
                <p className="mt-1 text-[11px] text-slate-400">
                  {taskFormType === 'penalty' 
                    ? 'This value will subtract points when the chore fails to be done.' 
                    : 'This value will award points to roommate who completes it.'}
                </p>
              </div>

              <div className="mt-6 flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsTaskModalOpen(false)}
                  className="px-4 py-2 text-sm font-semibold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isCreatingTask}
                  className="px-5 py-2 text-sm font-semibold text-white bg-brand-600 hover:bg-brand-700 dark:bg-brand-500 dark:hover:bg-brand-600 rounded-xl"
                >
                  {isCreatingTask ? 'Saving...' : editingTask ? 'Update Task' : 'Create Task'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Log Task Completion */}
      {isLogModalOpen && activeLogTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setIsLogModalOpen(false)} />
          
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-md shadow-xl p-6 z-10 animate-scale-in">
            <div className="flex justify-between items-center mb-6">
              <div className="flex items-center gap-2">
                <span className={`w-2.5 h-2.5 rounded-full ${activeLogTask.points < 0 ? 'bg-rose-500' : 'bg-emerald-500'}`} />
                <h3 className="text-lg font-black text-slate-900 dark:text-white">
                  Log Chore Completion
                </h3>
              </div>
              <button onClick={() => setIsLogModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-850/60 mb-5">
              <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Selected Chore</span>
              <h4 className="font-extrabold text-slate-800 dark:text-slate-200 text-sm mt-0.5">{activeLogTask.task_name}</h4>
              <span className={`inline-block text-xs font-black mt-1 ${activeLogTask.points < 0 ? 'text-rose-500' : 'text-emerald-500'}`}>
                {activeLogTask.points >= 0 ? '+' : ''}{activeLogTask.points} Points
              </span>
            </div>

            <form onSubmit={handleLogSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Who completed this task?
                </label>
                <select
                  required
                  value={logMemberId}
                  onChange={(e) => setLogMemberId(e.target.value)}
                  className="block w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-950 dark:text-slate-50 focus:outline-none focus:ring-2 focus:ring-brand-500 text-sm"
                >
                  {members.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Task Notes (Optional)
                </label>
                <input
                  type="text"
                  value={logNotes}
                  onChange={(e) => setLogNotes(e.target.value)}
                  className="block w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-950 dark:text-slate-50 focus:outline-none focus:ring-2 focus:ring-brand-500 text-sm"
                  placeholder="e.g. Cleared all dishes from lunch, took trash out"
                />
              </div>

              <div className="mt-6 flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsLogModalOpen(false)}
                  className="px-4 py-2 text-sm font-semibold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isLoggingTask}
                  className="px-5 py-2.5 text-sm font-semibold text-white bg-brand-600 hover:bg-brand-700 dark:bg-brand-500 dark:hover:bg-brand-600 rounded-xl shadow-sm flex items-center gap-1.5"
                >
                  <span>Save Log</span>
                  <Check className="w-4 h-4" />
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
