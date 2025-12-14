import { create } from 'zustand';
import { TaskFilter } from '../types/task.types';

interface TasksStore {
  filter: TaskFilter;
  setFilter: (filter: TaskFilter) => void;
}

export const useTasksStore = create<TasksStore>((set) => ({
  filter: 'all',
  setFilter: (filter) => set({ filter }),
}));

