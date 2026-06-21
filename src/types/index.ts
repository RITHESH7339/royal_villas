export interface Profile {
  id: string;
  name: string;
  created_at: string;
}

export interface Room {
  id: string;
  name: string;
  code: string;
  created_by: string | null;
  created_at: string;
}

export interface RoomMember {
  id: string;
  room_id: string;
  user_id: string;
  joined_at: string;
  profile?: Profile;
}

export interface Task {
  id: string;
  room_id: string;
  task_name: string;
  points: number;
  created_by: string | null;
  created_at: string;
}

export interface TaskLog {
  id: string;
  room_id: string;
  task_id: string;
  completed_by: string;
  completed_at: string;
  notes: string | null;
  task?: Task;
  profile?: Profile;
}

export interface UserStats {
  userId: string;
  name: string;
  score: number;
  tasksCompleted: number;
  rank: number;
}

export interface StreakInfo {
  currentStreak: number;
  lastCompletedDate: string | null;
}
