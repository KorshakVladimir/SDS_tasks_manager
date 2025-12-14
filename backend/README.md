# Task Management Backend API

A RESTful API backend for the Task Management Dashboard built with NestJS and TypeScript.

## Overview

This backend provides a complete CRUD API for managing tasks. All data is persisted in a static JSON file (`data/tasks.json`), making it simple to set up and run without requiring a database.

## Features

- **RESTful API** with full CRUD operations
- **Data Validation** using class-validator
- **Error Handling** with meaningful error messages
- **JSON File Storage** - no database required
- **TypeScript** for type safety
- **CORS Enabled** for frontend integration

## Technology Stack

- **NestJS** - Progressive Node.js framework
- **TypeScript** - Type-safe JavaScript
- **class-validator** - DTO validation
- **uuid** - Unique ID generation

## Project Structure

```
backend/
├── src/
│   ├── main.ts                 # Application entry point
│   ├── app.module.ts           # Root module
│   └── tasks/
│       ├── tasks.module.ts     # Tasks feature module
│       ├── tasks.controller.ts # API endpoints
│       ├── tasks.service.ts    # Business logic
│       ├── dto/                # Data Transfer Objects
│       │   ├── create-task.dto.ts
│       │   └── update-task.dto.ts
│       ├── interfaces/         # TypeScript interfaces
│       │   └── task.interface.ts
│       └── storage/            # Storage service
│           └── storage.service.ts
├── data/
│   └── tasks.json             # JSON data file
├── package.json
├── tsconfig.json
└── README.md
```

## Setup and Installation

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn

### Installation

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. The `data/tasks.json` file will be created automatically on first run if it doesn't exist.

## Running the Application

### Development Mode

```bash
npm run start:dev
```

The server will start on `http://localhost:3001` by default.

### Production Mode

1. Build the application:
```bash
npm run build
```

2. Start the production server:
```bash
npm run start:prod
```

## API Endpoints

All endpoints are prefixed with `/api/tasks`

### Get All Tasks

```http
GET /api/tasks
```

**Response:**
```json
[
  {
    "id": "1",
    "title": "Sample Task",
    "description": "This is a sample task",
    "priority": "Medium",
    "status": "pending",
    "dueDate": "2024-01-15",
    "createdAt": "2024-01-01T10:00:00Z",
    "updatedAt": "2024-01-01T10:00:00Z"
  }
]
```

### Get Task by ID

```http
GET /api/tasks/:id
```

**Response:**
```json
{
  "id": "1",
  "title": "Sample Task",
  "description": "This is a sample task",
  "priority": "Medium",
  "status": "pending",
  "dueDate": "2024-01-15",
  "createdAt": "2024-01-01T10:00:00Z",
  "updatedAt": "2024-01-01T10:00:00Z"
}
```

### Create Task

```http
POST /api/tasks
Content-Type: application/json
```

**Request Body:**
```json
{
  "title": "New Task",
  "description": "Task description (optional)",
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

### Update Task

```http
PUT /api/tasks/:id
Content-Type: application/json
```

**Request Body:**
```json
{
  "title": "Updated Task",
  "status": "completed",
  "priority": "Low"
}
```

**Fields:** All fields are optional
- `title`: Task title
- `description`: Task description
- `priority`: One of "High", "Medium", "Low"
- `status`: One of "pending", "completed"
- `dueDate`: ISO date string (YYYY-MM-DD)

**Response:** Updated task object

### Delete Task

```http
DELETE /api/tasks/:id
```

**Response:** 204 No Content

## Data Model

### Task Object

```typescript
{
  id: string;              // Unique identifier (UUID)
  title: string;           // Required
  description?: string;    // Optional
  priority: "High" | "Medium" | "Low";  // Default: "Medium"
  status: "pending" | "completed";      // Default: "pending"
  dueDate?: string;        // Optional ISO date string (YYYY-MM-DD)
  createdAt: string;       // ISO timestamp (auto-generated)
  updatedAt: string;       // ISO timestamp (auto-updated)
}
```

## Error Handling

The API returns appropriate HTTP status codes:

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

## Scripts

- `npm run start` - Start the application
- `npm run start:dev` - Start in development mode with hot-reload
- `npm run start:debug` - Start in debug mode
- `npm run start:prod` - Start in production mode
- `npm run build` - Build the application
- `npm run format` - Format code with Prettier
- `npm run lint` - Lint the codebase
- `npm test` - Run unit tests
- `npm run test:e2e` - Run end-to-end tests

## Environment Variables

- `PORT` - Server port (default: 3001)

## Notes

- The `data/tasks.json` file is automatically created if it doesn't exist
- All timestamps are in ISO 8601 format
- Task IDs are generated using UUID v4
- The storage service handles file I/O operations asynchronously
- CORS is enabled to allow frontend communication

