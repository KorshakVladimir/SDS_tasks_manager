import React from 'react';
import { useTasks } from '../hooks/use-tasks';
import { useTasksStore } from '../store/tasks.store';
import { TaskList } from '../components/TaskList';
import { Sidebar } from '../components/Sidebar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Task } from '../types/task.types';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from '@/lib/theme-provider';

export default function TasksPage() {
  const { data: tasks = [], isLoading, error } = useTasks();
  const { filter } = useTasksStore();
  const { theme, toggleTheme } = useTheme();
  const [selectedView, setSelectedView] = React.useState<string>('inbox');
  const [isCreateDialogOpen, setIsCreateDialogOpen] = React.useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = React.useState(false);

  const filteredTasks = React.useMemo(() => {
    let filtered: Task[] = tasks;

    // Apply status filter
    if (filter !== 'all') {
      filtered = filtered.filter((task) => task.status === filter);
    }

    // Apply view filter
    if (selectedView === 'today') {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      filtered = filtered.filter((task) => {
        if (!task.dueDate) return false;
        const taskDate = new Date(task.dueDate);
        taskDate.setHours(0, 0, 0, 0);
        return taskDate.getTime() === today.getTime();
      });
    } else if (selectedView === 'upcoming') {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      filtered = filtered.filter((task) => {
        if (!task.dueDate) return false;
        const taskDate = new Date(task.dueDate);
        taskDate.setHours(0, 0, 0, 0);
        return taskDate.getTime() >= today.getTime();
      });
    } else if (selectedView.startsWith('project:')) {
      const project = selectedView.replace('project:', '');
      filtered = filtered.filter((task) => task.project === project);
    } else if (selectedView === 'inbox') {
      // Show all tasks for inbox
    } else if (selectedView === 'search') {
      // For search, we'll show all tasks (search functionality can be added later)
    } else if (selectedView === 'filters') {
      // Show all tasks for filters
    }

    return filtered;
  }, [tasks, filter, selectedView]);

  if (error) {
    return (
      <div className="flex">
        <Sidebar
          onCreateTaskClick={() => setIsCreateDialogOpen(true)}
          selectedView={selectedView}
          onViewChange={setSelectedView}
          isCollapsed={isSidebarCollapsed}
          onToggleCollapse={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
        />
        <div className={`${isSidebarCollapsed ? 'ml-12' : 'ml-64'} flex-1 container mx-auto p-6 transition-all`}>
          <Card className="border-destructive">
            <CardHeader>
              <CardTitle className="text-destructive">Error</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Failed to load tasks. Please try again later.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen">
      <Sidebar
        onCreateTaskClick={() => setIsCreateDialogOpen(true)}
        selectedView={selectedView}
        onViewChange={setSelectedView}
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
      />
      <div className={`${isSidebarCollapsed ? 'ml-12' : 'ml-64'} flex-1 min-w-0 transition-all`}>
        <div className="container mx-auto p-6 max-w-5xl">
          <div className="mb-8 flex items-center justify-between">
            <h1 className="text-3xl font-bold tracking-tight">
              {selectedView === 'today'
                ? 'Today'
                : selectedView === 'upcoming'
                  ? 'Upcoming'
                  : selectedView === 'inbox'
                    ? 'Inbox'
                    : selectedView.startsWith('project:')
                      ? selectedView.replace('project:', '')
                      : 'Tasks'}
            </h1>
            <button
              onClick={toggleTheme}
              className="p-2 rounded-md hover:bg-muted transition-colors text-muted-foreground"
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? (
                <Sun className="h-5 w-5" />
              ) : (
                <Moon className="h-5 w-5" />
              )}
            </button>
          </div>

          <TaskList
            tasks={filteredTasks}
            isLoading={isLoading}
            isCreateDialogOpen={isCreateDialogOpen}
            onCreateDialogChange={setIsCreateDialogOpen}
          />
        </div>
      </div>
    </div>
  );
}

