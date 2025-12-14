import React from 'react';
import { useTasks } from '../hooks/use-tasks';
import { useTasksStore } from '../store/tasks.store';
import { TaskList } from '../components/TaskList';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function TasksPage() {
  const { data: tasks = [], isLoading, error } = useTasks();
  const { filter } = useTasksStore();

  const filteredTasks = React.useMemo(() => {
    if (filter === 'all') {
      return tasks;
    }
    return tasks.filter((task) => task.status === filter);
  }, [tasks, filter]);

  if (error) {
    return (
      <div className="container mx-auto p-6">
        <Card className="border-destructive">
          <CardHeader>
            <CardTitle className="text-destructive">Error</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">
              Failed to load tasks. Please try again later.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 max-w-7xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Task Management</h1>
        <p className="text-muted-foreground mt-2">
          Organize and manage your tasks efficiently
        </p>
      </div>

      <TaskList tasks={filteredTasks} isLoading={isLoading} />
    </div>
  );
}

