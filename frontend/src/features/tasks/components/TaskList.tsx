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
  const [createError, setCreateError] = React.useState<any>(null);
  const [updateError, setUpdateError] = React.useState<any>(null);

  const createTask = useCreateTask();
  const updateTask = useUpdateTask();
  const deleteTask = useDeleteTask();

  const handleCreate = (data: CreateTaskDto | UpdateTaskDto) => {
    setCreateError(null);
    createTask.mutate(data as CreateTaskDto, {
      onSuccess: () => {
        setIsCreateDialogOpen(false);
        setCreateError(null);
      },
      onError: (error: any) => {
        // Pass the full error object to preserve field-specific errors
        const errorData = error.response?.data || {
          message: error.message || 'Failed to create task',
        };
        setCreateError(errorData);
      },
    });
  };

  const handleUpdate = (data: UpdateTaskDto) => {
    if (editingTask) {
      setUpdateError(null);
      updateTask.mutate(
        { id: editingTask.id, data },
        {
          onSuccess: () => {
            setEditingTask(undefined);
            setUpdateError(null);
          },
          onError: (error: any) => {
            // Pass the full error object to preserve field-specific errors
            const errorData = error.response?.data || {
              message: error.message || 'Failed to update task',
            };
            setUpdateError(errorData);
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
        onOpenChange={(open) => {
          setIsCreateDialogOpen(open);
          if (!open) setCreateError(null);
        }}
        onSubmit={(data) => handleCreate(data)}
        isLoading={createTask.isPending}
        error={createError}
      />

      {editingTask && (
        <TaskForm
          open={!!editingTask}
          onOpenChange={(open) => {
            if (!open) {
              setEditingTask(undefined);
              setUpdateError(null);
            }
          }}
          task={editingTask}
          onSubmit={handleUpdate}
          isLoading={updateTask.isPending}
          error={updateError}
        />
      )}
    </>
  );
}

