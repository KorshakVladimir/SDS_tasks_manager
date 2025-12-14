import { Plus, Inbox, ChevronLeft, ChevronRight } from 'lucide-react';
import { INBOX_VIEW } from '../constants';

interface SidebarProps {
  onCreateTaskClick: () => void;
  selectedView?: string;
  onViewChange?: (view: string) => void;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
}

export function Sidebar({ onCreateTaskClick, selectedView, onViewChange, isCollapsed = false, onToggleCollapse }: SidebarProps) {
  const handleViewClick = (view: string) => {
    if (onViewChange) {
      onViewChange(view);
    }
  };

  if (isCollapsed) {
    return (
      <div className="w-12 border-r bg-background h-screen fixed left-0 top-0 z-10 flex flex-col items-center py-4">
        <button
          onClick={onToggleCollapse}
          className="p-2 rounded-md hover:bg-muted transition-colors mb-4"
          aria-label="Expand sidebar"
        >
          <ChevronRight className="h-5 w-5 text-muted-foreground" />
        </button>
        <button
          onClick={onCreateTaskClick}
          className="p-2 rounded-md hover:bg-muted transition-colors text-muted-foreground"
          aria-label="Add task"
        >
          <Plus className="h-5 w-5" />
        </button>
        <button
          onClick={() => handleViewClick(INBOX_VIEW)}
          className={`p-2 rounded-md transition-colors ${
            selectedView === INBOX_VIEW
              ? 'bg-red-50 text-red-600 dark:bg-red-950 dark:text-red-400'
              : 'text-muted-foreground hover:bg-muted'
          }`}
          aria-label="Inbox"
        >
          <Inbox className="h-5 w-5" />
        </button>
      </div>
    );
  }

  return (
    <div className="w-64 border-r bg-background h-screen fixed left-0 top-0 overflow-y-auto z-10 transition-all">
      <div className="p-4 space-y-6 flex flex-col h-full">
        {/* Toggle Button */}
        <div className="flex justify-end">
          <button
            onClick={onToggleCollapse}
            className="p-1.5 rounded-md hover:bg-muted transition-colors"
            aria-label="Collapse sidebar"
          >
            <ChevronLeft className="h-4 w-4 text-muted-foreground" />
          </button>
        </div>
        {/* Navigation Items */}
        <nav className="space-y-1">
          {/* Add Task Button */}
          <button
            onClick={onCreateTaskClick}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <Plus className="h-4 w-4" />
            Add task
          </button>
          <button
            onClick={() => handleViewClick(INBOX_VIEW)}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
              selectedView === INBOX_VIEW
                ? 'bg-red-50 text-red-600 dark:bg-red-950 dark:text-red-400'
                : 'text-muted-foreground hover:bg-muted hover:text-foreground'
            }`}
          >
            <Inbox className="h-4 w-4" />
            Inbox
          </button>
        </nav>
      </div>
    </div>
  );
}
