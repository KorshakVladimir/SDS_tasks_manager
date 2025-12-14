import {
  Injectable,
  NotFoundException,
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
    return await this.storageService.readTasks();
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

    const newTask: Task = {
      id: uuidv4(),
      title: createTaskDto.title,
      description: createTaskDto.description,
      priority: createTaskDto.priority || Priority.MEDIUM,
      status: TaskStatus.PENDING,
      dueDate: createTaskDto.dueDate,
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
}

