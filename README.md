# Task Management Dashboard - Frontend

A modern, responsive task management application built with React, TypeScript, and Tailwind CSS.

## Overview

This frontend application provides a clean and intuitive interface for managing personal tasks. It features a feature-based (domain-driven) architecture, real-time data synchronization, and a beautiful UI built with shadcn/ui components.

The application communicates with a NestJS backend API to perform all CRUD operations on tasks. The frontend is built with modern React patterns, including React Query for server state management and Zustand for client-side state.

## Key Features

- ✅ **Task List View** - Clean, organized card-based layout with drag-and-drop reordering
- ✅ **Task Creation** - Form with validation for adding new tasks
- ✅ **Task Management** - Edit, delete, and mark tasks as complete
- ✅ **Task Reordering** - Drag and drop to reorder tasks
- ✅ **Filtering** - Filter by status (all, pending, completed)
- ✅ **Loading States** - Visual feedback during API calls
- ✅ **Error Handling** - Meaningful error messages and toast notifications
- ✅ **Responsive Design** - Works seamlessly on desktop and mobile devices
- ✅ **Keyboard Accessibility** - Full keyboard navigation support
- ✅ **Form Validation** - Client-side validation with Zod schemas
- ✅ **Optimistic Updates** - Instant UI feedback with React Query

## Technology Stack

### Core Technologies

- **React 18** - Modern UI library with hooks and concurrent features
- **TypeScript** - Type safety and improved developer experience
- **Vite** - Fast build tool and dev server with HMR

### UI & Styling

- **Tailwind CSS** - Utility-first CSS framework for rapid UI development
- **shadcn/ui** - High-quality, accessible component library built on Radix UI
- **Lucide React** - Consistent icon library

### State Management

- **React Query (TanStack Query)** - Server state management, caching, and synchronization
- **Zustand** - Lightweight client state management for UI state

### Forms & Validation

- **React Hook Form** - Performant form library with minimal re-renders
- **Zod** - TypeScript-first schema validation

### HTTP & Data

- **Axios** - Promise-based HTTP client with interceptors
- **date-fns** - Modern date utility library

### Drag & Drop

- **@dnd-kit** - Accessible drag-and-drop library

## Technology Choices, Reasoning, and Trade-offs

### React 18 + TypeScript

**Why:** React 18 provides modern features like concurrent rendering and automatic batching. TypeScript adds type safety, catching errors at compile time and improving IDE support.

**Trade-offs:**
- ✅ Better developer experience and fewer runtime errors
- ✅ Better code maintainability and refactoring
- ⚠️ Slightly more verbose code and initial setup overhead

### Vite

**Why:** Vite offers significantly faster development server startup and HMR compared to Create React App or Webpack.

**Trade-offs:**
- ✅ Extremely fast dev server and HMR
- ✅ Native ESM support
- ✅ Optimized production builds
- ⚠️ Less mature ecosystem than Webpack (though rapidly improving)

### Tailwind CSS

**Why:** Utility-first approach allows rapid UI development without writing custom CSS. Consistent design system through utility classes.

**Trade-offs:**
- ✅ Faster development, no context switching
- ✅ Smaller production bundle (with purging)
- ✅ Consistent design system
- ⚠️ HTML can become verbose with many classes
- ⚠️ Learning curve for utility-first approach

### shadcn/ui

**Why:** Copy-paste component library built on Radix UI primitives. Full control over components, no dependency on a specific version.

**Trade-offs:**
- ✅ Full control over component code
- ✅ Accessible by default (Radix UI)
- ✅ Customizable and themeable
- ✅ No version lock-in
- ⚠️ Components are copied into codebase (larger repo size)
- ⚠️ Manual updates required

### React Query (TanStack Query)

**Why:** Handles server state, caching, background refetching, and optimistic updates automatically. Reduces boilerplate significantly.

**Trade-offs:**
- ✅ Automatic caching and synchronization
- ✅ Built-in loading and error states
- ✅ Optimistic updates support
- ✅ Reduces boilerplate code
- ⚠️ Learning curve for complex queries
- ⚠️ Can be overkill for simple use cases

### Zustand

**Why:** Minimal, unopinionated state management. Perfect for simple client-side state like filters. Much lighter than Redux.

**Trade-offs:**
- ✅ Simple API, minimal boilerplate
- ✅ Small bundle size (~1KB)
- ✅ No providers needed
- ⚠️ Less tooling than Redux
- ⚠️ Not ideal for complex state logic

### React Hook Form + Zod

**Why:** React Hook Form minimizes re-renders by using uncontrolled components. Zod provides runtime validation with TypeScript inference.

**Trade-offs:**
- ✅ Better performance than controlled components
- ✅ Type-safe validation with Zod
- ✅ Less boilerplate than manual form handling
- ⚠️ Different mental model than controlled components
- ⚠️ Zod adds bundle size

### Axios

**Why:** More features than fetch (interceptors, automatic JSON parsing, request/response transformation).

**Trade-offs:**
- ✅ Better developer experience
- ✅ Request/response interceptors
- ✅ Automatic JSON parsing
- ⚠️ Larger bundle size than native fetch
- ⚠️ Additional dependency

### @dnd-kit

**Why:** Modern, accessible drag-and-drop library. Better than react-beautiful-dnd (no longer maintained) and more accessible than HTML5 drag API.

**Trade-offs:**
- ✅ Accessible by default
- ✅ Modern React patterns
- ✅ Actively maintained
- ⚠️ More setup than simple drag-and-drop
- ⚠️ Learning curve for complex interactions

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

### Starting Both Backend and Frontend

To run the full application, you need to start both the backend and frontend servers:

#### Option 1: Run in Separate Terminals (Recommended)

**Terminal 1 - Backend:**
```bash
cd backend
npm install
npm run start:dev
```
The backend will start on `http://localhost:3001`

**Terminal 2 - Frontend:**
```bash
cd frontend
npm install
npm run dev
```
The frontend will start on `http://localhost:3000`

#### Option 2: Using npm scripts (if available)

If you have a root-level `package.json` with scripts, you can run both simultaneously.

### Development Mode

```bash
npm run dev
```

The application will start on `http://localhost:3000` by default.

**Important:** Make sure the backend server is running on `http://localhost:3001` before starting the frontend.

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

**Note:** For production, you'll also need to build and run the backend server separately.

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

## API Documentation

The frontend communicates with the backend API through the following endpoints. All endpoints are prefixed with `/api/tasks` and are automatically proxied from the frontend dev server to `http://localhost:3001`.

### Base URL

- **Development:** `http://localhost:3000/api` (proxied to `http://localhost:3001/api`)
- **Production:** Configure based on your backend deployment

### Endpoints

#### Get All Tasks

```http
GET /api/tasks
```

**Response:** Array of task objects
```json
[
  {
    "id": "uuid-string",
    "title": "Task Title",
    "description": "Task description",
    "priority": "High",
    "status": "pending",
    "dueDate": "2024-12-31",
    "createdAt": "2024-01-01T10:00:00Z",
    "updatedAt": "2024-01-01T10:00:00Z"
  }
]
```

#### Get Task by ID

```http
GET /api/tasks/:id
```

**Response:** Single task object

#### Create Task

```http
POST /api/tasks
Content-Type: application/json
```

**Request Body:**
```json
{
  "title": "New Task",
  "description": "Optional description",
  "priority": "High",
  "dueDate": "2024-12-31"
}
```

**Fields:**
- `title` (required): Task title
- `description` (optional): Task description
- `priority` (optional): One of "High", "Medium", "Low" (defaults to "Medium")
- `dueDate` (optional): ISO date string (YYYY-MM-DD)

**Response:** Created task object with generated ID and timestamps

#### Update Task

```http
PUT /api/tasks/:id
Content-Type: application/json
```

**Request Body:** (all fields optional)
```json
{
  "title": "Updated Task",
  "description": "Updated description",
  "priority": "Low",
  "status": "completed",
  "dueDate": "2024-12-31"
}
```

**Response:** Updated task object

#### Delete Task

```http
DELETE /api/tasks/:id
```

**Response:** 204 No Content

#### Reorder Tasks

```http
POST /api/tasks/reorder
Content-Type: application/json
```

**Request Body:**
```json
{
  "taskIds": ["id1", "id2", "id3"]
}
```

**Response:** Array of reordered task objects

### Error Handling

The API returns standard HTTP status codes:
- `200 OK` - Successful GET/PUT request
- `201 Created` - Successful POST request
- `204 No Content` - Successful DELETE request
- `400 Bad Request` - Validation error
- `404 Not Found` - Task not found
- `500 Internal Server Error` - Server error

**Error Response Format:**
```json
{
  "statusCode": 404,
  "message": "Task with ID 123 not found",
  "error": "Not Found"
}
```

### API Client Implementation

All API calls are handled through:
- **API Client:** `src/features/tasks/api/tasks.api.ts`
- **React Query Hooks:** `src/features/tasks/hooks/use-tasks.ts`
- **Base API Config:** `src/lib/api.ts`

The frontend uses Axios for HTTP requests and React Query for caching, automatic refetching, and optimistic updates.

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

