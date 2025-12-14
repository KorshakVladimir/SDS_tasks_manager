import { UseFormRegister, FieldErrors, UseFormSetValue } from 'react-hook-form';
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
import { Priority, Task } from '../types/task.types';
import { TaskFormData } from '../schemas/task-form.schema';
import { getMinDueDate } from '../utils/date.utils';

interface TaskFormFieldsProps {
  register: UseFormRegister<TaskFormData>;
  errors: FieldErrors<TaskFormData>;
  setValue: UseFormSetValue<TaskFormData>;
  priority: Priority | undefined;
  todayDateString: string;
  task?: Task;
}

export function TaskFormFields({
  register,
  errors,
  setValue,
  priority,
  todayDateString,
  task,
}: TaskFormFieldsProps) {
  return (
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
          placeholder="Enter task description"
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
                  getMinDueDate(task.dueDate, todayDateString)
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
  );
}
