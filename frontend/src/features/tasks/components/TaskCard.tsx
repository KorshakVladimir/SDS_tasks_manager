import React from 'react';
import { format } from 'date-fns';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Task, Priority, TaskStatus } from '../types/task.types';
import { Edit2, Trash2, CheckCircle2, Circle } from 'lucide-react';

interface TaskCardProps {
  task: Task;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
  onToggleStatus: (id: string, status: TaskStatus) => void;
  isDeleting?: boolean;
}

const priorityColors = {
  [Priority.HIGH]: 'bg-red-100 text-red-800 border-red-200',
  [Priority.MEDIUM]: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  [Priority.LOW]: 'bg-green-100 text-green-800 border-green-200',
};

export function TaskCard({
  task,
  onEdit,
  onDelete,
  onToggleStatus,
  isDeleting,
}: TaskCardProps) {
  const isCompleted = task.status === TaskStatus.COMPLETED;
  const priorityColor = priorityColors[task.priority] || priorityColors[Priority.MEDIUM];

  return (
    <Card className={`transition-all ${isCompleted ? 'opacity-75' : ''}`}>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle
              className={`text-lg ${
                isCompleted ? 'line-through text-muted-foreground' : ''
              }`}
            >
              {task.title}
            </CardTitle>
            {task.description && (
              <CardDescription className="mt-2">
                {task.description}
              </CardDescription>
            )}
          </div>
          <div className="flex gap-2 ml-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() =>
                onToggleStatus(
                  task.id,
                  isCompleted ? TaskStatus.PENDING : TaskStatus.COMPLETED,
                )
              }
              className="h-8 w-8"
              aria-label={isCompleted ? 'Mark as pending' : 'Mark as completed'}
            >
              {isCompleted ? (
                <CheckCircle2 className="h-4 w-4 text-green-600" />
              ) : (
                <Circle className="h-4 w-4" />
              )}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => onEdit(task)}
              className="h-8 w-8"
              aria-label="Edit task"
            >
              <Edit2 className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => onDelete(task.id)}
              disabled={isDeleting}
              className="h-8 w-8 text-destructive hover:text-destructive"
              aria-label="Delete task"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex items-center gap-2 flex-wrap">
          <Badge className={priorityColor}>{task.priority}</Badge>
          <Badge variant={isCompleted ? 'default' : 'secondary'}>
            {task.status}
          </Badge>
          {task.dueDate && (
            <span className="text-sm text-muted-foreground">
              Due: {format(new Date(task.dueDate), 'MMM dd, yyyy')}
            </span>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

