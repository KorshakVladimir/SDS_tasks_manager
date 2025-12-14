import { TaskFormData } from '../schemas/task-form.schema';

export interface BackendError {
  message?: string | string[];
  errors?: Record<string, string[]>;
  statusCode?: number;
}

// Helper function to extract field name from NestJS validation error message
export function extractFieldFromMessage(message: string): string | null {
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
export function mapBackendFieldToFormField(backendField: string): keyof TaskFormData | null {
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
