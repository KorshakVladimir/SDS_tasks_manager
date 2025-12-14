import { Injectable, Logger } from '@nestjs/common';
import { promises as fs } from 'fs';
import * as path from 'path';
import { Task, TasksData } from '../interfaces/task.interface';

@Injectable()
export class StorageService {
  private readonly logger = new Logger(StorageService.name);
  private readonly dataFilePath = path.join(process.cwd(), 'data', 'tasks.json');

  async readTasks(): Promise<Task[]> {
    try {
      await this.ensureDataDirectory();
      const fileContent = await fs.readFile(this.dataFilePath, 'utf-8');
      const data: TasksData = JSON.parse(fileContent);
      return data.tasks || [];
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
        // File doesn't exist, return empty array
        this.logger.log('Tasks file not found, initializing with empty array');
        return [];
      }
      this.logger.error('Error reading tasks file', error);
      throw new Error('Failed to read tasks');
    }
  }

  async writeTasks(tasks: Task[]): Promise<void> {
    try {
      await this.ensureDataDirectory();
      const data: TasksData = { tasks };
      await fs.writeFile(
        this.dataFilePath,
        JSON.stringify(data, null, 2),
        'utf-8',
      );
    } catch (error) {
      this.logger.error('Error writing tasks file', error);
      throw new Error('Failed to write tasks');
    }
  }

  private async ensureDataDirectory(): Promise<void> {
    const dataDir = path.dirname(this.dataFilePath);
    try {
      await fs.access(dataDir);
    } catch {
      await fs.mkdir(dataDir, { recursive: true });
    }
  }
}

