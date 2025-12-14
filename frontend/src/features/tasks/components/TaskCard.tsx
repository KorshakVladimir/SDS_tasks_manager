import { format } from 'date-fns';
import { Button } from '@/components/ui/button';
import { Task, TaskStatus } from '../types/task.types';
import { Edit2, Trash2, CheckCircle2, Circle, Calendar, Clock } from 'lucide-react';

interface TaskCardProps {
  task: Task;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
  onToggleStatus: (id: string, status: TaskStatus) => void;
  isDeleting?: boolean;
}

export function TaskCard({
  task,
  onEdit,
  onDelete,
  onToggleStatus,
  isDeleting,
}: TaskCardProps) {
  const isCompleted = task.status === TaskStatus.COMPLETED;

  const formatDueDate = (dateString?: string) => {
    if (!dateString) return null;
    try {
      const date = new Date(dateString);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const taskDate = new Date(date);
      taskDate.setHours(0, 0, 0, 0);
      
      if (taskDate.getTime() === today.getTime()) {
        return 'Today';
      }
      
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);
      if (taskDate.getTime() === tomorrow.getTime()) {
        return 'Tomorrow';
      }
      
      return format(date, 'MMM d');
    } catch {
      return null;
    }
  };

  const formatTime = (dateString?: string) => {
    if (!dateString) return null;
    try {
      const date = new Date(dateString);
      return format(date, 'h:mm a');
    } catch {
      return null;
    }
  };

  const dueDateFormatted = formatDueDate(task.dueDate);
  const timeFormatted = formatTime(task.dueDate);

  return (
    <div className="group flex items-start gap-3 py-2 px-1 hover:bg-muted/50 rounded-md transition-colors">
      <button
        onClick={() =>
          onToggleStatus(
            task.id,
            isCompleted ? TaskStatus.PENDING : TaskStatus.COMPLETED,
          )
        }
        className="mt-0.5 flex-shrink-0"
        aria-label={isCompleted ? 'Mark as pending' : 'Mark as completed'}
      >
        {isCompleted ? (
          <CheckCircle2 className="h-5 w-5 text-green-600" />
        ) : (
          <Circle className="h-5 w-5 text-muted-foreground hover:text-foreground transition-colors" />
        )}
      </button>
      
      <div className="flex-1 min-w-0">
        <div
          className={`text-base ${
            isCompleted
              ? 'line-through text-muted-foreground'
              : 'text-foreground'
          }`}
        >
          {task.title}
        </div>
        {(dueDateFormatted || timeFormatted) && (
          <div className="flex items-center gap-3 mt-1 text-sm text-muted-foreground">
            {timeFormatted && (
              <span className="flex items-center gap-1">
                <Clock className="h-3 w-3" />
                {timeFormatted}
              </span>
            )}
            {dueDateFormatted && (
              <span className="flex items-center gap-1">
                <Calendar className="h-3 w-3" />
                {dueDateFormatted}
              </span>
            )}
          </div>
        )}
      </div>

      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => onEdit(task)}
          className="h-7 w-7"
          aria-label="Edit task"
        >
          <Edit2 className="h-3.5 w-3.5" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => onDelete(task.id)}
          disabled={isDeleting}
          className="h-7 w-7 text-destructive hover:text-destructive"
          aria-label="Delete task"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </Button>
      </div>
    </div>
  );
}

