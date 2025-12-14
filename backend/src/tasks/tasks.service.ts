import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { StorageService } from './storage/storage.service';
import { Task, TaskStatus, Priority } from './interfaces/task.interface';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class TasksService {
  private readonly logger = new Logger(TasksService.name);

  constructor(private readonly storageService: StorageService) {}

  async findAll(): Promise<Task[]> {
    const tasks = await this.storageService.readTasks();
    // Ensure all tasks have an order value, defaulting to their index
    const tasksWithOrder = tasks.map((task, index) => ({
      ...task,
      order: task.order !== undefined ? task.order : index,
    }));
    // Sort by order, then by createdAt as fallback
    return tasksWithOrder.sort((a, b) => {
      if (a.order !== undefined && b.order !== undefined) {
        return a.order - b.order;
      }
      return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    });
  }

  async findOne(id: string): Promise<Task> {
    const tasks = await this.storageService.readTasks();
    const task = tasks.find((t) => t.id === id);

    if (!task) {
      throw new NotFoundException(`Task with ID ${id} not found`);
    }

    return task;
  }

  async create(createTaskDto: CreateTaskDto): Promise<Task> {
    const tasks = await this.storageService.readTasks();
    const now = new Date().toISOString();
    
    // Find the maximum order value and add 1, or default to 0
    const maxOrder = tasks.reduce((max, task) => {
      return Math.max(max, task.order !== undefined ? task.order : -1);
    }, -1);

    const newTask: Task = {
      id: uuidv4(),
      title: createTaskDto.title,
      description: createTaskDto.description,
      priority: createTaskDto.priority || Priority.MEDIUM,
      status: TaskStatus.PENDING,
      dueDate: createTaskDto.dueDate,
      order: maxOrder + 1,
      createdAt: now,
      updatedAt: now,
    };

    tasks.push(newTask);
    await this.storageService.writeTasks(tasks);

    this.logger.log(`Created task with ID: ${newTask.id}`);
    return newTask;
  }

  async update(id: string, updateTaskDto: UpdateTaskDto): Promise<Task> {
    const tasks = await this.storageService.readTasks();
    const taskIndex = tasks.findIndex((t) => t.id === id);

    if (taskIndex === -1) {
      throw new NotFoundException(`Task with ID ${id} not found`);
    }

    const existingTask = tasks[taskIndex];
    const updatedTask: Task = {
      ...existingTask,
      ...updateTaskDto,
      updatedAt: new Date().toISOString(),
    };

    tasks[taskIndex] = updatedTask;
    await this.storageService.writeTasks(tasks);

    this.logger.log(`Updated task with ID: ${id}`);
    return updatedTask;
  }

  async remove(id: string): Promise<void> {
    const tasks = await this.storageService.readTasks();
    const taskIndex = tasks.findIndex((t) => t.id === id);

    if (taskIndex === -1) {
      throw new NotFoundException(`Task with ID ${id} not found`);
    }

    tasks.splice(taskIndex, 1);
    await this.storageService.writeTasks(tasks);

    this.logger.log(`Deleted task with ID: ${id}`);
  }

  async reorderTasks(taskIds: string[]): Promise<Task[]> {
    const tasks = await this.storageService.readTasks();
    
    // Validate that all provided task IDs exist
    const existingTaskIds = new Set(tasks.map((task) => task.id));
    const invalidTaskIds = taskIds.filter((id) => !existingTaskIds.has(id));
    
    if (invalidTaskIds.length > 0) {
      throw new NotFoundException(
        `Task IDs not found: ${invalidTaskIds.join(', ')}`,
      );
    }

    // Validate that all tasks are included (no duplicates)
    const uniqueTaskIds = new Set(taskIds);
    if (uniqueTaskIds.size !== taskIds.length) {
      throw new BadRequestException('Duplicate task IDs are not allowed');
    }

    if (uniqueTaskIds.size !== tasks.length) {
      this.logger.warn(
        `Reordering ${uniqueTaskIds.size} tasks out of ${tasks.length} total tasks. Missing tasks will retain their current order.`,
      );
    }
    
    // Update order for each task based on its position in the array
    const updatedTasks = tasks.map((task) => {
      const newIndex = taskIds.indexOf(task.id);
      if (newIndex !== -1) {
        return {
          ...task,
          order: newIndex,
          updatedAt: new Date().toISOString(),
        };
      }
      // Tasks not in the reorder list keep their current order
      return task;
    });

    await this.storageService.writeTasks(updatedTasks);
    this.logger.log(`Reordered ${taskIds.length} tasks`);
    
    // Return tasks sorted by order
    return updatedTasks.sort((a, b) => {
      if (a.order !== undefined && b.order !== undefined) {
        return a.order - b.order;
      }
      return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    });
  }
}

