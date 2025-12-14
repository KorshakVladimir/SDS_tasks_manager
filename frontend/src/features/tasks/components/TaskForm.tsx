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

// Create schema factory function to make validation context-aware
const createTaskSchema = (isEditing: boolean = false, originalDueDate?: string) => {
  return z.object({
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
    dueDate: z
      .string()
      .optional()
      .refine(
        (val) => {
          // If no value provided, it's valid (optional field)
          if (!val || val.trim() === '') {
            return true;
          }
          
          const trimmedVal = val.trim();
          
          // Check if it's a valid date string (ISO 8601 format)
          // Accepts formats like: YYYY-MM-DD (from HTML date input), YYYY-MM-DDTHH:mm:ss.sssZ, etc.
          const dateRegex = /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}:\d{2}(\.\d{3})?(Z|[+-]\d{2}:\d{2})?)?$/;
          if (!dateRegex.test(trimmedVal)) {
            return false;
          }
          
          // Check if it's a valid date (handles both YYYY-MM-DD and full ISO 8601)
          const date = new Date(trimmedVal);
          if (isNaN(date.getTime())) {
            return false;
          }
          
          // Additional validation: ensure the date string matches the parsed date
          // This prevents invalid dates like 2024-02-30
          const dateParts = trimmedVal.split('T')[0].split('-');
          if (dateParts.length === 3) {
            const year = parseInt(dateParts[0], 10);
            const month = parseInt(dateParts[1], 10);
            const day = parseInt(dateParts[2], 10);
            
            // Check if the parsed date matches the input
            if (
              date.getFullYear() !== year ||
              date.getMonth() + 1 !== month ||
              date.getDate() !== day
            ) {
              return false;
            }
          }
          
          return true;
        },
        {
          message: 'Due date must be a valid date in ISO 8601 format (e.g., YYYY-MM-DD).',
        }
      )
      .refine(
        (val) => {
          // If no value provided, it's valid (optional field)
          if (!val || val.trim() === '') {
            return true;
          }
          
          // When editing, allow past dates if the original task had a past date
          // This prevents blocking edits of existing tasks with past due dates
          if (isEditing && originalDueDate) {
            const originalDate = new Date(originalDueDate);
            originalDate.setHours(0, 0, 0, 0);
            
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            
            // If original date was in the past, allow keeping past dates
            if (originalDate.getTime() < today.getTime()) {
              return true; // Allow any date when editing a task that already had a past date
            }
          }
          
          // For new tasks or tasks with future dates, validate that the date is not in the past
          const date = new Date(val);
          const today = new Date();
          today.setHours(0, 0, 0, 0); // Reset time to start of day for comparison
          
          const dueDate = new Date(date);
          dueDate.setHours(0, 0, 0, 0); // Reset time to start of day for comparison
          
          // Allow today and future dates, but not past dates (unless editing a task with past date)
          return dueDate.getTime() >= today.getTime();
        },
        {
          message: 'Due date cannot be in the past. Please select today or a future date.',
        }
      ),
  });
};

type TaskFormData = z.infer<ReturnType<typeof createTaskSchema>>;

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
  // Create schema based on whether we're editing and the original task's due date
  const taskSchema = React.useMemo(
    () => createTaskSchema(!!task, task?.dueDate),
    [task]
  );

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
    mode: 'onSubmit', // Validate only when form is submitted
    reValidateMode: 'onSubmit',
    defaultValues: {
      title: task?.title || '',
      description: task?.description || '',
      priority: task?.priority || Priority.MEDIUM,
      dueDate: task?.dueDate || '',
    },
  });

  const priority = watch('priority');

  // Get today's date in YYYY-MM-DD format for the date input min attribute
  const todayDateString = React.useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return today.toISOString().split('T')[0];
  }, []);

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
    // This function is ONLY called when react-hook-form validation passes
    // Clear any existing errors before submitting
    clearErrors();
    setGeneralError(null);
    // Submit to backend - validation has already passed
    onSubmit(data);
    // Don't reset here - let the form preserve values in case of error
    // Reset will happen when dialog closes on successful submission
  };

  const handleFormError = (errors: any) => {
    // This function is called when react-hook-form validation fails
    // react-hook-form automatically sets field errors, so they will be displayed
    // The form will NOT submit to the backend when this function is called
    console.debug('Form validation failed, preventing submission:', errors);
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
        <form onSubmit={handleSubmit(handleFormSubmit, handleFormError)} noValidate>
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

            <div className="grid grid-cols-[1fr_auto] gap-4">
              <div className="grid gap-2">
                <Label htmlFor="priority">Priority</Label>
                <Select
                  value={priority}
                  onValueChange={(value) =>
                    setValue('priority', value as Priority, { shouldValidate: false })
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

              <div className="grid gap-2 w-fit">
                <Label htmlFor="dueDate">Due Date</Label>
                <Input
                  id="dueDate"
                  type="date"
                  {...register('dueDate')}
                  min={
                    task && task.dueDate
                      ? // When editing: only restrict if original date was in the future
                        (() => {
                          const originalDate = new Date(task.dueDate);
                          originalDate.setHours(0, 0, 0, 0);
                          const today = new Date();
                          today.setHours(0, 0, 0, 0);
                          // If original date was in the past, allow any date (no min)
                          // If original date was today or future, require today or future
                          return originalDate.getTime() >= today.getTime()
                            ? todayDateString
                            : undefined;
                        })()
                      : // For new tasks: always require today or future
                        todayDateString
                  }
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

