import { IsString, IsOptional, IsEnum, IsDateString } from 'class-validator';
import { Priority } from './create-task.dto';

export enum TaskStatus {
  PENDING = 'pending',
  COMPLETED = 'completed',
}

export class UpdateTaskDto {
  @IsString()
  @IsOptional()
  title?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsEnum(Priority)
  @IsOptional()
  priority?: Priority;

  @IsEnum(TaskStatus)
  @IsOptional()
  status?: TaskStatus;

  @IsOptional()
  @IsDateString()
  dueDate?: string;
}

