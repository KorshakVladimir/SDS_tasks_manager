import * as z from 'zod';
import { Priority } from '../types/task.types';

// Create schema factory function to make validation context-aware
export const createTaskSchema = (isEditing: boolean = false, originalDueDate?: string) => {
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

export type TaskFormData = z.infer<ReturnType<typeof createTaskSchema>>;
