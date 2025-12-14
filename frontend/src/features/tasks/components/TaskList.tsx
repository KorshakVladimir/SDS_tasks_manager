import React from 'react';
import { Task, TaskStatus } from '../types/task.types';
import { TaskCard } from './TaskCard';
import { useDeleteTask, useUpdateTask, useCreateTask } from '../hooks/use-tasks';
import { TaskForm } from './TaskForm';
import { CreateTaskDto, UpdateTaskDto } from '../types/task.types';
import { Loader2 } from 'lucide-react';
import { FilterBar } from './FilterBar';

interface TaskListProps {
  tasks: Task[];
  isLoading?: boolean;
}

export function TaskList({ tasks, isLoading }: TaskListProps) {
  const [editingTask, setEditingTask] = React.useState<Task | undefined>();
  const [isCreateDialogOpen, setIsCreateDialogOpen] = React.useState(false);
  const [deletingTaskId, setDeletingTaskId] = React.useState<string | null>(
    null,
  );

  const createTask = useCreateTask();
  const updateTask = useUpdateTask();
  const deleteTask = useDeleteTask();

  const handleCreate = (data: CreateTaskDto) => {
    createTask.mutate(data, {
      onSuccess: () => {
        setIsCreateDialogOpen(false);
      },
    });
  };

  const handleUpdate = (data: UpdateTaskDto) => {
    if (editingTask) {
      updateTask.mutate(
        { id: editingTask.id, data },
        {
          onSuccess: () => {
            setEditingTask(undefined);
          },
        },
      );
    }
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      setDeletingTaskId(id);
      deleteTask.mutate(id, {
        onSuccess: () => {
          setDeletingTaskId(null);
        },
        onError: () => {
          setDeletingTaskId(null);
        },
      });
    }
  };

  const handleToggleStatus = (id: string, status: TaskStatus) => {
    updateTask.mutate({ id, data: { status } });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <>
      <FilterBar onCreateClick={() => setIsCreateDialogOpen(true)} />

      {tasks.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-muted-foreground">No tasks found.</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onEdit={setEditingTask}
              onDelete={handleDelete}
              onToggleStatus={handleToggleStatus}
              isDeleting={deletingTaskId === task.id && deleteTask.isPending}
            />
          ))}
        </div>
      )}

      <TaskForm
        open={isCreateDialogOpen}
        onOpenChange={setIsCreateDialogOpen}
        onSubmit={handleCreate}
        isLoading={createTask.isPending}
      />

      {editingTask && (
        <TaskForm
          open={!!editingTask}
          onOpenChange={(open) => !open && setEditingTask(undefined)}
          task={editingTask}
          onSubmit={handleUpdate}
          isLoading={updateTask.isPending}
        />
      )}
    </>
  );
}

