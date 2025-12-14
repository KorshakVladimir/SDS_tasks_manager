import { Button } from '@/components/ui/button';
import { useTasksStore } from '../store/tasks.store';
import { TaskFilter } from '../types/task.types';


export function FilterBar() {
  const { filter, setFilter } = useTasksStore();

  const filters: { label: string; value: TaskFilter }[] = [
    { label: 'All', value: 'all' },
    { label: 'Pending', value: 'pending' },
    { label: 'Completed', value: 'completed' },
  ];

  return (
    <div className="flex items-center justify-between mb-6">
      <div className="flex gap-2">
        {filters.map((f) => (
          <Button
            key={f.value}
            variant={filter === f.value ? 'default' : 'outline'}
            onClick={() => setFilter(f.value)}
            size="sm"
          >
            {f.label}
          </Button>
        ))}
      </div>
    </div>
  );
}

