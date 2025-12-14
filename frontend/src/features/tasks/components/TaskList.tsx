import React from 'react';
import { Task, TaskStatus } from '../types/task.types';
import { TaskCard } from './TaskCard';
import { useDeleteTask, useUpdateTask, useCreateTask, useReorderTasks } from '../hooks/use-tasks';
import { TaskForm } from './TaskForm';
import { DeleteConfirmationDialog } from './DeleteConfirmationDialog';
import { CreateTaskDto, UpdateTaskDto } from '../types/task.types';
import { Loader2 } from 'lucide-react';
import { FilterBar } from './FilterBar';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';

interface TaskListProps {
  tasks: Task[];
  isLoading?: boolean;
  isCreateDialogOpen?: boolean;
  onCreateDialogChange?: (open: boolean) => void;
}

export function TaskList({
  tasks,
  isLoading,
  isCreateDialogOpen: externalCreateDialogOpen,
  onCreateDialogChange,
}: TaskListProps) {
  const [editingTask, setEditingTask] = React.useState<Task | undefined>();
  const [internalCreateDialogOpen, setInternalCreateDialogOpen] = React.useState(false);
  
  const isCreateDialogOpen = externalCreateDialogOpen !== undefined 
    ? externalCreateDialogOpen 
    : internalCreateDialogOpen;
  
  const setIsCreateDialogOpen = onCreateDialogChange || setInternalCreateDialogOpen;
  const [deletingTaskId, setDeletingTaskId] = React.useState<string | null>(
    null,
  );
  const [taskToDelete, setTaskToDelete] = React.useState<Task | null>(null);
  const [createError, setCreateError] = React.useState<any>(null);
  const [updateError, setUpdateError] = React.useState<any>(null);

  const createTask = useCreateTask();
  const updateTask = useUpdateTask();
  const deleteTask = useDeleteTask();
  const reorderTasks = useReorderTasks();

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // Sort tasks by order
  const sortedTasks = React.useMemo(() => {
    return [...tasks].sort((a, b) => {
      const orderA = a.order !== undefined ? a.order : Number.MAX_SAFE_INTEGER;
      const orderB = b.order !== undefined ? b.order : Number.MAX_SAFE_INTEGER;
      if (orderA !== orderB) {
        return orderA - orderB;
      }
      return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    });
  }, [tasks]);

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (!over || active.id === over.id) {
      return;
    }

    const oldIndex = sortedTasks.findIndex((task) => task.id === active.id);
    const newIndex = sortedTasks.findIndex((task) => task.id === over.id);

    if (oldIndex !== -1 && newIndex !== -1) {
      // Reorder tasks
      const reorderedTasks = arrayMove(sortedTasks, oldIndex, newIndex);
      
      // Update order for all tasks
      const taskIds = reorderedTasks.map((task) => task.id);
      reorderTasks.mutate(taskIds);
    }
  };

  const handleCreate = (data: CreateTaskDto | UpdateTaskDto) => {
    setCreateError(null);
    const taskData = data as CreateTaskDto;
    
    createTask.mutate(taskData, {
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
    const task = tasks.find((t) => t.id === id);
    if (task) {
      setTaskToDelete(task);
    }
  };

  const handleConfirmDelete = () => {
    if (taskToDelete) {
      setDeletingTaskId(taskToDelete.id);
      deleteTask.mutate(taskToDelete.id, {
        onSuccess: () => {
          setDeletingTaskId(null);
          setTaskToDelete(null);
        },
        onError: () => {
          setDeletingTaskId(null);
          setTaskToDelete(null);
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
      <FilterBar />

      {tasks.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-muted-foreground">No tasks found.</p>
        </div>
      ) : (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={sortedTasks.map((task) => task.id)}
            strategy={verticalListSortingStrategy}
          >
            <div className="space-y-1">
              {sortedTasks.map((task) => (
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
          </SortableContext>
        </DndContext>
      )}

      <TaskForm
        open={isCreateDialogOpen}
        onOpenChange={(open) => {
          setIsCreateDialogOpen(open);
          if (!open) {
            setCreateError(null);
          }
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

      {taskToDelete && (
        <DeleteConfirmationDialog
          open={!!taskToDelete}
          onOpenChange={(open) => {
            if (!open) {
              setTaskToDelete(null);
            }
          }}
          taskTitle={taskToDelete.title}
          onConfirm={handleConfirmDelete}
          isLoading={deletingTaskId === taskToDelete.id && deleteTask.isPending}
        />
      )}
    </>
  );
}

