import { Module } from '@nestjs/common';
import { TasksController } from './tasks.controller';
import { TasksService } from './tasks.service';
import { StorageService } from './storage/storage.service';

@Module({
  controllers: [TasksController],
  providers: [TasksService, StorageService],
})
export class TasksModule {}

