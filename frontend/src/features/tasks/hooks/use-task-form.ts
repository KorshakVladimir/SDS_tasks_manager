import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Task, Priority } from '../types/task.types';
import { createTaskSchema, TaskFormData } from '../schemas/task-form.schema';
import {
  BackendError,
  extractFieldFromMessage,
  mapBackendFieldToFormField,
} from '../utils/error-handling.utils';

interface UseTaskFormProps {
  task?: Task;
  error?: string | BackendError | null;
  onSubmit: (data: TaskFormData) => void;
  open: boolean;
}

export function useTaskForm({ task, error, onSubmit, open }: UseTaskFormProps) {
  // Create schema based on whether we're editing and the original task's due date
  const taskSchema = React.useMemo(
    () => createTaskSchema(!!task, task?.dueDate),
    [task]
  );

  const form = useForm<TaskFormData>({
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

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
    setError,
    clearErrors,
  } = form;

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

  const clearFormErrors = () => {
    clearErrors();
    setGeneralError(null);
  };

  return {
    register,
    handleSubmit: handleSubmit(handleFormSubmit, handleFormError),
    setValue,
    watch,
    errors,
    priority,
    todayDateString,
    generalError,
    clearFormErrors,
  };
}
