import { IsArray, IsString, ArrayMinSize } from 'class-validator';

export class ReorderTasksDto {
  @IsArray()
  @ArrayMinSize(1, { message: 'At least one task ID is required' })
  @IsString({ each: true, message: 'Each task ID must be a string' })
  taskIds: string[];
}
