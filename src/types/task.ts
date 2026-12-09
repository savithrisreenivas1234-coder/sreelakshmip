export interface Task {
  id: string;
  title: string;
  completed: boolean;
  createdAt: number;
  updatedAt: number;
}

export type TaskFilter = 'all' | 'pending' | 'completed';
