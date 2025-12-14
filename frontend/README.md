# Task Management Dashboard - Frontend

A modern, responsive task management application built with React, TypeScript, and Tailwind CSS.

## Overview

This frontend application provides a clean and intuitive interface for managing personal tasks. It features a feature-based (domain-driven) architecture, real-time data synchronization, and a beautiful UI built with shadcn/ui components.

## Features

- ✅ **Task List View** - Clean, organized card-based layout
- ✅ **Task Creation** - Form with validation for adding new tasks
- ✅ **Task Management** - Edit, delete, and mark tasks as complete
- ✅ **Filtering** - Filter by status (all, pending, completed)
- ✅ **Loading States** - Visual feedback during API calls
- ✅ **Error Handling** - Meaningful error messages and toast notifications
- ✅ **Responsive Design** - Works seamlessly on desktop and mobile devices
- ✅ **Keyboard Accessibility** - Full keyboard navigation support

## Technology Stack

- **React 18** - UI library
- **TypeScript** - Type safety
- **Vite** - Build tool and dev server
- **Tailwind CSS** - Utility-first CSS framework
- **shadcn/ui** - High-quality component library
- **React Query (TanStack Query)** - Server state management
- **Zustand** - Client state management
- **React Hook Form** - Form handling
- **Zod** - Schema validation
- **Axios** - HTTP client
- **date-fns** - Date formatting
- **Lucide React** - Icon library

## Project Structure

```
frontend/
├── src/
│   ├── components/
│   │   └── ui/              # shadcn/ui components
│   ├── features/
│   │   └── tasks/            # Tasks feature (domain-driven)
│   │       ├── api/          # API client functions
│   │       ├── components/   # Feature-specific components
│   │       ├── hooks/        # React Query hooks
│   │       ├── pages/        # Page components
│   │       ├── store/        # Zustand store
│   │       └── types/        # TypeScript types
│   ├── lib/                  # Shared utilities
│   ├── App.tsx               # Root component
│   ├── main.tsx              # Entry point
│   └── index.css             # Global styles
├── package.json
├── tsconfig.json
├── vite.config.ts
└── tailwind.config.js
```

## Setup and Installation

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- Backend server running on `http://localhost:3001`

### Installation

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

## Running the Application

### Development Mode

```bash
npm run dev
```

The application will start on `http://localhost:3000` by default.

The Vite dev server is configured to proxy API requests to the backend:
- Frontend: `http://localhost:3000`
- Backend API: `http://localhost:3001` (proxied via `/api`)

### Production Build

1. Build the application:
```bash
npm run build
```

2. Preview the production build:
```bash
npm run preview
```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## Features Implementation

### Task Management

- **Create Task**: Click "New Task" button, fill in the form (title is required)
- **Edit Task**: Click the edit icon on any task card
- **Delete Task**: Click the delete icon, confirm the action
- **Toggle Status**: Click the circle/checkmark icon to toggle between pending and completed
- **Filter Tasks**: Use the filter buttons (All, Pending, Completed) to filter tasks

### Form Validation

- Title is required
- Description is optional
- Priority defaults to "Medium" if not specified
- Due date is optional and accepts date format

### State Management

- **React Query**: Manages server state (tasks data, mutations)
- **Zustand**: Manages client state (filter selection)
- **React Hook Form**: Manages form state and validation

## API Integration

The frontend communicates with the backend API through:

- `GET /api/tasks` - Fetch all tasks
- `POST /api/tasks` - Create a new task
- `PUT /api/tasks/:id` - Update a task
- `DELETE /api/tasks/:id` - Delete a task

All API calls are handled through React Query hooks in `src/features/tasks/hooks/use-tasks.ts`.

## Component Architecture

### Feature-Based Structure

The application follows a feature-based (domain-driven) architecture:

- Each feature (e.g., `tasks`) is self-contained with its own:
  - API layer
  - Components
  - Hooks
  - Types
  - Store (if needed)

### UI Components

shadcn/ui components are used throughout:
- Button, Card, Dialog, Input, Label, Select, Textarea
- Toast notifications for user feedback
- Badge for status and priority indicators

## Styling

- **Tailwind CSS** for utility-first styling
- **CSS Variables** for theming (light/dark mode support)
- **Responsive Design** with mobile-first approach

## Accessibility

- Semantic HTML elements
- ARIA labels on interactive elements
- Keyboard navigation support
- Focus management in dialogs
- Screen reader friendly

## Error Handling

- API errors are caught and displayed via toast notifications
- Loading states are shown during async operations
- Form validation errors are displayed inline
- Network errors are handled gracefully

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Development Notes

- The app uses React Query for caching and automatic refetching
- Zustand is used for simple client-side state (filter)
- All forms use React Hook Form with Zod validation
- Date formatting uses `date-fns` library
- Icons are from `lucide-react`

## Troubleshooting

### API Connection Issues

If you encounter API connection errors:
1. Ensure the backend server is running on `http://localhost:3001`
2. Check the Vite proxy configuration in `vite.config.ts`
3. Verify CORS settings on the backend

### Build Issues

If the build fails:
1. Clear `node_modules` and reinstall: `rm -rf node_modules && npm install`
2. Clear Vite cache: `rm -rf node_modules/.vite`
3. Check TypeScript errors: `npx tsc --noEmit`

## License

This project is part of a take-home assignment.

