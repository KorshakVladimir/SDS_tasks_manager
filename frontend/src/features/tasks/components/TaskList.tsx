import React from 'react';
import { Task, TaskStatus } from '../types/task.types';
import { TaskCard } from './TaskCard';
import { useDeleteTask, useUpdateTask, useCreateTask, useReorderTasks } from '../hooks/use-tasks';
import { TaskForm } from './TaskForm';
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
  const [createProject, setCreateProject] = React.useState<string | undefined>();
  
  const isCreateDialogOpen = externalCreateDialogOpen !== undefined 
    ? externalCreateDialogOpen 
    : internalCreateDialogOpen;
  
  const setIsCreateDialogOpen = onCreateDialogChange || setInternalCreateDialogOpen;
  const [deletingTaskId, setDeletingTaskId] = React.useState<string | null>(
    null,
  );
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

  // Group tasks by project
  const groupedTasks = React.useMemo(() => {
    const groups: Record<string, Task[]> = {};
    
    tasks.forEach((task) => {
      const project = task.project || '';
      if (!groups[project]) {
        groups[project] = [];
      }
      groups[project].push(task);
    });

    // Sort tasks within each group by order
    Object.keys(groups).forEach((project) => {
      groups[project].sort((a, b) => {
        const orderA = a.order !== undefined ? a.order : Number.MAX_SAFE_INTEGER;
        const orderB = b.order !== undefined ? b.order : Number.MAX_SAFE_INTEGER;
        if (orderA !== orderB) {
          return orderA - orderB;
        }
        return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      });
    });

    // Sort groups: "My Projects" first, then "Team", then alphabetically
    // Empty string (no project) goes to the end
    const sortedGroups = Object.entries(groups).sort(([a], [b]) => {
      if (a === '') return 1;
      if (b === '') return -1;
      if (a === 'My Projects') return -1;
      if (b === 'My Projects') return 1;
      if (a === 'Team') return -1;
      if (b === 'Team') return 1;
      return a.localeCompare(b);
    });

    return sortedGroups;
  }, [tasks]);

  const handleDragEnd = (event: DragEndEvent, project: string) => {
    const { active, over } = event;

    if (!over || active.id === over.id) {
      return;
    }

    const projectTasks = groupedTasks.find(([p]) => p === project)?.[1] || [];
    const oldIndex = projectTasks.findIndex((task) => task.id === active.id);
    const newIndex = projectTasks.findIndex((task) => task.id === over.id);

    if (oldIndex !== -1 && newIndex !== -1) {
      // Reorder tasks within the project group
      const reorderedProjectTasks = arrayMove(projectTasks, oldIndex, newIndex);
      
      // Build the complete task order: all tasks maintaining their relative positions,
      // but with the reordered project tasks inserted in their new order
      const allTaskIds: string[] = [];
      
      groupedTasks.forEach(([p, projectTasksList]) => {
        if (p === project) {
          // Insert reordered tasks for this project
          reorderedProjectTasks.forEach((task) => {
            allTaskIds.push(task.id);
          });
        } else {
          // Keep other projects' tasks in their current order
          projectTasksList.forEach((task) => {
            allTaskIds.push(task.id);
          });
        }
      });
      
      // Update order for all tasks
      reorderTasks.mutate(allTaskIds);
    }
  };

  const handleCreate = (data: CreateTaskDto | UpdateTaskDto) => {
    setCreateError(null);
    const taskData = {
      ...data,
      ...(createProject && { project: createProject }),
    } as CreateTaskDto;
    
    createTask.mutate(taskData, {
      onSuccess: () => {
        setIsCreateDialogOpen(false);
        setCreateProject(undefined);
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
      <FilterBar />

      {tasks.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-muted-foreground">No tasks found.</p>
        </div>
      ) : (
        <div className="space-y-8">
          {groupedTasks.map(([project, projectTasks]) => (
            <div key={project || 'no-project'} className="space-y-2">
              {project && (
                <h2 className="text-lg font-semibold text-foreground mb-4">
                  {project}
                </h2>
              )}
              <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragEnd={(event) => handleDragEnd(event, project)}
              >
                <SortableContext
                  items={projectTasks.map((task) => task.id)}
                  strategy={verticalListSortingStrategy}
                >
                  <div className="space-y-1">
                    {projectTasks.map((task) => (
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
            </div>
          ))}
        </div>
      )}

      <TaskForm
        open={isCreateDialogOpen}
        onOpenChange={(open) => {
          setIsCreateDialogOpen(open);
          if (!open) {
            setCreateError(null);
            setCreateProject(undefined);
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
    </>
  );
}

