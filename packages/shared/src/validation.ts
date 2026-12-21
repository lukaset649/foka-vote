import { z } from 'zod';
import { SLUG_PATTERN } from './slug.js';

export interface ValidationIssue {
  path: string;
  message: string;
}

export function maxLengthMessage(maxLength: number): string {
  return `must be at most ${maxLength} characters long`;
}

export const requiredText = z.string().trim().min(1, 'must not be empty');

export function optionalText(maxLength?: number) {
  const text = z.string().trim();
  return (maxLength === undefined ? text : text.max(maxLength, maxLengthMessage(maxLength)))
    .transform((value) => (value === '' ? null : value))
    .nullish();
}

export const accessCode = z
  .string()
  .refine((value) => value === '' || value.trim().length > 0, 'must not be blank')
  .transform((value) => (value === '' ? null : value.trim()))
  .nullish();

export const isoDateTime = z.iso.datetime({ offset: true, error: 'must be an ISO 8601 date' });

export const slug = z
  .string()
  .regex(SLUG_PATTERN, 'may contain only lowercase letters, digits and single hyphens');

export const optionalSlug = z.union([z.literal('').transform(() => undefined), slug]).optional();
