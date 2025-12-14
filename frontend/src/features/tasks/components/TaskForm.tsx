import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Priority, Task, CreateTaskDto, UpdateTaskDto } from '../types/task.types';

const taskSchema = z.object({
  title: z
    .string({
      required_error: 'Task title is required. Please enter a title for your task.',
    })
    .refine(
      (val) => {
        const trimmed = val.trim();
        return trimmed.length >= 3;
      },
      {
        message: 'Task title must be at least 3 characters long (excluding leading/trailing spaces). Please provide a more descriptive title.',
      }
    )
    .refine(
      (val) => {
        const trimmed = val.trim();
        return trimmed.length <= 200;
      },
      {
        message: 'Task title is too long. Please keep it under 200 characters (excluding leading/trailing spaces) for better readability.',
      }
    )
    .refine(
      (val) => val.trim().length > 0,
      {
        message: 'Task title cannot be only whitespace. Please enter a meaningful title.',
      }
    ),
  description: z.string().optional(),
  priority: z.nativeEnum(Priority).optional(),
  dueDate: z.string().optional(),
});

type TaskFormData = z.infer<typeof taskSchema>;

interface BackendError {
  message?: string | string[];
  errors?: Record<string, string[]>;
  statusCode?: number;
}

interface TaskFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  task?: Task;
  onSubmit: (data: CreateTaskDto | UpdateTaskDto) => void;
  isLoading?: boolean;
  error?: string | BackendError | null;
}

// Helper function to extract field name from NestJS validation error message
function extractFieldFromMessage(message: string): string | null {
  // NestJS class-validator messages typically follow patterns like:
  // "title should not be empty"
  // "title must be a string"
  // "dueDate must be a valid ISO 8601 date string"
  const patterns = [
    /^(\w+)\s+(should|must|is)/i,
    /^(\w+)\s+should/i,
    /^(\w+)\s+must/i,
  ];

  for (const pattern of patterns) {
    const match = message.match(pattern);
    if (match && match[1]) {
      return match[1].toLowerCase();
    }
  }

  return null;
}

// Map backend field names to form field names
// Handles case-insensitive matching and common variations
function mapBackendFieldToFormField(backendField: string): keyof TaskFormData | null {
  const normalizedField = backendField.toLowerCase().trim();
  
  // Skip status field as it's not in the form
  if (normalizedField === 'status') {
    return null;
  }
  
  const fieldMap: Record<string, keyof TaskFormData> = {
    title: 'title',
    description: 'description',
    priority: 'priority',
    duedate: 'dueDate', // Handle camelCase variations
    'due-date': 'dueDate', // Handle kebab-case
    'due_date': 'dueDate', // Handle snake_case
  };

  return fieldMap[normalizedField] || null;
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
    watch,
    reset,
    formState: { errors },
    setError,
    clearErrors,
  } = useForm<TaskFormData>({
    resolver: zodResolver(taskSchema),
    mode: 'onSubmit',
    reValidateMode: 'onChange',
    defaultValues: {
      title: task?.title || '',
      description: task?.description || '',
      priority: task?.priority || Priority.MEDIUM,
      dueDate: task?.dueDate || '',
    },
  });

  const priority = watch('priority');

  // Reset form when dialog opens or task changes
  React.useEffect(() => {
    if (open) {
      if (task) {
        reset({
          title: task.title,
          description: task.description || '',
          priority: task.priority,
          dueDate: task.dueDate || '',
        });
      } else {
        reset({
          title: '',
          description: '',
          priority: Priority.MEDIUM,
          dueDate: '',
        });
      }
    }
  }, [task, reset, open]);

  // Clear errors when dialog closes
  React.useEffect(() => {
    if (!open) {
      clearErrors();
      setGeneralError(null);
    }
  }, [open, clearErrors]);

  const [generalError, setGeneralError] = React.useState<string | null>(null);

  // Handle API errors
  React.useEffect(() => {
    if (error) {
      // Clear previous errors
      clearErrors();
      setGeneralError(null);

      // Parse error - could be string or object
      let errorData: BackendError;
      try {
        if (typeof error === 'string') {
          // Try to parse as JSON, fallback to plain string
          try {
            errorData = JSON.parse(error);
          } catch {
            errorData = { message: error };
          }
        } else {
          errorData = error;
        }
      } catch {
        setGeneralError(typeof error === 'string' ? error : 'An error occurred. Please try again.');
        return;
      }

      const fieldErrors: string[] = [];
      const generalErrors: string[] = [];

      // Priority 1: Handle errors object (NestJS validation format)
      // Format: { message: "Validation failed", errors: { dueDate: ["dueDate must be a valid ISO 8601 date string"] } }
      if (errorData.errors && typeof errorData.errors === 'object') {
        Object.keys(errorData.errors).forEach((field) => {
          const formField = mapBackendFieldToFormField(field);
          const errorMessages = Array.isArray(errorData.errors![field])
            ? errorData.errors![field]
            : [errorData.errors![field]];

          if (formField && errorMessages.length > 0) {
            // Use the first error message for the field
            const errorMsg = errorMessages[0];
            setError(formField, {
              type: 'server',
              message: errorMsg,
            });
            fieldErrors.push(errorMsg);
          } else {
            // Field not mapped, add to general errors
            generalErrors.push(...errorMessages);
          }
        });
      }

      // Priority 2: Handle message array (alternative NestJS format)
      if (Array.isArray(errorData.message)) {
        errorData.message.forEach((msg: string) => {
          const backendField = extractFieldFromMessage(msg);
          const formField = backendField ? mapBackendFieldToFormField(backendField) : null;

          if (formField) {
            // Only set if not already set from errors object
            if (!fieldErrors.some((e) => e === msg)) {
              setError(formField, {
                type: 'server',
                message: msg,
              });
              fieldErrors.push(msg);
            }
          } else {
            generalErrors.push(msg);
          }
        });
      }
      // Priority 3: Handle single string message
      else if (errorData.message && typeof errorData.message === 'string') {
        // Only process if we haven't already handled field errors from errors object
        if (fieldErrors.length === 0) {
          const backendField = extractFieldFromMessage(errorData.message);
          const formField = backendField ? mapBackendFieldToFormField(backendField) : null;

          if (formField) {
            setError(formField, {
              type: 'server',
              message: errorData.message,
            });
            fieldErrors.push(errorData.message);
          } else {
            generalErrors.push(errorData.message);
          }
        } else {
          // We have field errors, but also a general message - add it as general error
          generalErrors.push(errorData.message);
        }
      }

      // Set general error if there are any non-field-specific errors
      if (generalErrors.length > 0) {
        setGeneralError(generalErrors.join('. '));
      }
    } else {
      setGeneralError(null);
    }
  }, [error, setError, clearErrors]);

  const handleFormSubmit = (data: TaskFormData) => {
    // Clear any existing errors before submitting
    clearErrors();
    setGeneralError(null);
    onSubmit(data);
    // Don't reset here - let the form preserve values in case of error
    // Reset will happen when dialog closes on successful submission
  };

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
        <form onSubmit={handleSubmit(handleFormSubmit)}>
          {generalError && (
            <div className="mb-4 p-3 rounded-md bg-destructive/10 border border-destructive/20">
              <p className="text-sm text-destructive font-medium" role="alert">
                {generalError}
              </p>
            </div>
          )}
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="title">
                Title <span className="text-destructive">*</span>
              </Label>
              <Input
                id="title"
                {...register('title')}
                placeholder="Enter task title"
                className={errors.title ? 'border-destructive' : ''}
                aria-invalid={errors.title ? 'true' : 'false'}
              />
              {errors.title && (
                <p className="text-sm text-destructive" role="alert">
                  {errors.title.message}
                </p>
              )}
            </div>

            <div className="grid gap-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                {...register('description')}
                placeholder="Enter task description (optional)"
                rows={3}
                className={errors.description ? 'border-destructive' : ''}
                aria-invalid={errors.description ? 'true' : 'false'}
              />
              {errors.description && (
                <p className="text-sm text-destructive" role="alert">
                  {errors.description.message}
                </p>
              )}
            </div>

            <div className="grid gap-2">
              <Label htmlFor="priority">Priority</Label>
              <Select
                value={priority}
                onValueChange={(value) =>
                  setValue('priority', value as Priority, { shouldValidate: true })
                }
              >
                <SelectTrigger
                  className={errors.priority ? 'border-destructive' : ''}
                  aria-invalid={errors.priority ? 'true' : 'false'}
                >
                  <SelectValue placeholder="Select priority" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={Priority.HIGH}>High</SelectItem>
                  <SelectItem value={Priority.MEDIUM}>Medium</SelectItem>
                  <SelectItem value={Priority.LOW}>Low</SelectItem>
                </SelectContent>
              </Select>
              {errors.priority && (
                <p className="text-sm text-destructive" role="alert">
                  {errors.priority.message}
                </p>
              )}
            </div>

            <div className="grid gap-2">
              <Label htmlFor="dueDate">Due Date</Label>
              <Input
                id="dueDate"
                type="date"
                {...register('dueDate')}
                className={errors.dueDate ? 'border-destructive' : ''}
                aria-invalid={errors.dueDate ? 'true' : 'false'}
              />
              {errors.dueDate && (
                <p className="text-sm text-destructive" role="alert">
                  {errors.dueDate.message}
                </p>
              )}
            </div>
          </div>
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

