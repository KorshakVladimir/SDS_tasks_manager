import React from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Task, CreateTaskDto, UpdateTaskDto } from '../types/task.types';
import { BackendError } from '../utils/error-handling.utils';
import { useTaskForm } from '../hooks/use-task-form';
import { TaskFormFields } from './TaskFormFields';

interface TaskFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  task?: Task;
  onSubmit: (data: CreateTaskDto | UpdateTaskDto) => void;
  isLoading?: boolean;
  error?: string | BackendError | null;
}

export function TaskForm({
  open,
  onOpenChange,
  task,
  onSubmit,
  isLoading,
  error,
}: TaskFormProps) {
  const {
    register,
    handleSubmit,
    setValue,
    errors,
    priority,
    todayDateString,
    generalError,
    clearFormErrors,
  } = useTaskForm({
    task,
    error,
    onSubmit,
    open,
  });

  // Clear errors when dialog closes
  React.useEffect(() => {
    if (!open) {
      clearFormErrors();
    }
  }, [open, clearFormErrors]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{task ? 'Edit Task' : 'Create New Task'}</DialogTitle>
          <DialogDescription>
            {task
              ? 'Update the task details below.'
              : 'Fill in the details to create a new task.'}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} noValidate>
          {generalError && (
            <div className="mb-4 p-3 rounded-md bg-destructive/10 border border-destructive/20">
              <p className="text-sm text-destructive font-medium" role="alert">
                {generalError}
              </p>
            </div>
          )}
          <TaskFormFields
            register={register}
            errors={errors}
            setValue={setValue}
            priority={priority}
            todayDateString={todayDateString}
            task={task}
          />
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? 'Saving...' : task ? 'Update' : 'Create'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

