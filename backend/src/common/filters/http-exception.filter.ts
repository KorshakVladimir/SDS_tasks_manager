import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Response } from 'express';

interface ValidationError {
  property: string;
  constraints?: { [key: string]: string };
  children?: ValidationError[];
}

interface StructuredErrorResponse {
  message: string;
  errors: {
    [field: string]: string[];
  };
  general?: string[];
  statusCode: number;
}

@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: HttpException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const status = exception.getStatus();
    const exceptionResponse = exception.getResponse();

    // Handle validation errors (BadRequestException from ValidationPipe)
    if (status === HttpStatus.BAD_REQUEST && this.isValidationError(exceptionResponse)) {
      const structuredError = this.formatValidationErrors(exceptionResponse);
      return response.status(status).json(structuredError);
    }

    // Handle other HTTP exceptions
    const structuredError: StructuredErrorResponse = {
      message: exception.message || 'An error occurred',
      errors: {},
      statusCode: status,
    };

    if (typeof exceptionResponse === 'object' && exceptionResponse !== null) {
      const errorResponse = exceptionResponse as any;
      
      if (errorResponse.message) {
        if (Array.isArray(errorResponse.message)) {
          structuredError.general = errorResponse.message;
        } else {
          structuredError.general = [errorResponse.message];
        }
      }
    }

    response.status(status).json(structuredError);
  }

  private isValidationError(response: any): boolean {
    // Check if it's a ValidationPipe error (array of ValidationError objects)
    if (Array.isArray(response.message)) {
      return response.message.some(
        (item: any) => item && typeof item === 'object' && item.property !== undefined
      );
    }
    return false;
  }

  private formatValidationErrors(response: any): StructuredErrorResponse {
    const errors: { [field: string]: string[] } = {};
    const general: string[] = [];
    const validationErrors: ValidationError[] = [];

    // Extract validation error messages from ValidationPipe
    if (Array.isArray(response.message)) {
      validationErrors.push(...response.message);
    }

    // Process each validation error
    validationErrors.forEach((error: any) => {
      if (typeof error === 'string') {
        // Simple string error message (general error)
        general.push(error);
      } else if (error && typeof error === 'object' && error.property) {
        // Field-specific validation error
        const fieldName = error.property;
        const fieldErrors: string[] = [];

        // Extract constraint messages
        if (error.constraints && typeof error.constraints === 'object') {
          Object.values(error.constraints).forEach((constraint: any) => {
            if (typeof constraint === 'string') {
              fieldErrors.push(constraint);
            }
          });
        }

        // Handle nested validation errors (for nested objects/arrays)
        if (error.children && Array.isArray(error.children) && error.children.length > 0) {
          this.processNestedErrors(error.children, fieldName, errors);
        }

        if (fieldErrors.length > 0) {
          // If field already has errors, append to them
          if (errors[fieldName]) {
            errors[fieldName].push(...fieldErrors);
          } else {
            errors[fieldName] = fieldErrors;
          }
        }
      } else if (error && error.message) {
        // General error message
        general.push(error.message);
      }
    });

    // Build response - only include general if there are general errors
    const result: StructuredErrorResponse = {
      message: 'Validation failed',
      errors,
      statusCode: HttpStatus.BAD_REQUEST,
    };

    if (general.length > 0) {
      result.general = general;
    }

    return result;
  }

  private processNestedErrors(
    children: ValidationError[],
    parentPath: string,
    errors: { [field: string]: string[] },
  ): void {
    children.forEach((child) => {
      const fieldPath = parentPath ? `${parentPath}.${child.property}` : child.property;

      if (child.constraints) {
        const fieldErrors: string[] = [];
        Object.values(child.constraints).forEach((constraint: any) => {
          if (typeof constraint === 'string') {
            fieldErrors.push(constraint);
          }
        });
        if (fieldErrors.length > 0) {
          errors[fieldPath] = fieldErrors;
        }
      }

      if (child.children && child.children.length > 0) {
        this.processNestedErrors(child.children, fieldPath, errors);
      }
    });
  }
}
