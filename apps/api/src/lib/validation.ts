import type { ValidationIssue } from '@foka-vote/shared';
import type { z } from 'zod';
import { badRequest } from '../errors/app-error.js';

export function parseInput<Schema extends z.ZodType>(
  schema: Schema,
  input: unknown,
): z.output<Schema> {
  const result = schema.safeParse(input);
  if (result.success) {
    return result.data;
  }

  const issues: ValidationIssue[] = result.error.issues.map((issue) => ({
    path: issue.path.map(String).join('.'),
    message: issue.message,
  }));
  const [first] = issues;
  const message = first?.path
    ? `${first.path}: ${first.message}`
    : (first?.message ?? 'Invalid input');
  throw badRequest(message, { details: issues });
}
