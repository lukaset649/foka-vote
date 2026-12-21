import { z } from 'zod';
import { MAX_CONTEST_TOPIC_TITLE_LENGTH } from './constants.js';

export interface ContestTopicDto {
  id: string;
  title: string;
  createdAt: string;
}

export const saveContestTopicSchema = z.object({
  title: z
    .string()
    .transform((title) => title.trim().replace(/\s+/g, ' '))
    .pipe(
      z
        .string()
        .min(1, 'must not be empty')
        .max(
          MAX_CONTEST_TOPIC_TITLE_LENGTH,
          `must be at most ${MAX_CONTEST_TOPIC_TITLE_LENGTH} characters`,
        ),
    ),
});

export type SaveContestTopicDto = z.infer<typeof saveContestTopicSchema>;
