import { z } from 'zod';
import { MAX_ARTWORKS_PER_SUBMISSION_LIMIT } from './constants.js';
import type { PaginatedDto } from './list.js';
import { accessCode, isoDateTime, optionalSlug, optionalText, requiredText } from './validation.js';

export type ContestStatus = 'DRAFT' | 'SUBMISSIONS' | 'VOTING' | 'CLOSED';

export interface ContestDto {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  submissionStart: string;
  submissionDeadline: string;
  votingStart: string;
  votingEnd: string;
  maxArtworksPerSubmission: number;
  status: ContestStatus;
  hasAccessCode: boolean;
  createdAt: string;
}

export interface PublicContestListDto {
  current: ContestDto[];
  others: PaginatedDto<ContestDto>;
}

export interface AdminContestDto extends ContestDto {
  accessCode: string | null;
}

export const createContestSchema = z.object({
  title: requiredText,
  slug: optionalSlug,
  description: optionalText(),
  submissionStart: isoDateTime,
  submissionDeadline: isoDateTime,
  votingStart: isoDateTime,
  votingEnd: isoDateTime,
  maxArtworksPerSubmission: z
    .number()
    .int('must be an integer')
    .min(1, `must be between 1 and ${MAX_ARTWORKS_PER_SUBMISSION_LIMIT}`)
    .max(
      MAX_ARTWORKS_PER_SUBMISSION_LIMIT,
      `must be between 1 and ${MAX_ARTWORKS_PER_SUBMISSION_LIMIT}`,
    )
    .optional(),
  accessCode,
  topicId: z.string().optional(),
});

export const updateContestSchema = createContestSchema.omit({ topicId: true }).partial();

export type CreateContestDto = z.infer<typeof createContestSchema>;
export type UpdateContestDto = z.infer<typeof updateContestSchema>;
