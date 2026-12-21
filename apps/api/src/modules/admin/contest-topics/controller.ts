import type { Request, Response } from 'express';
import { saveContestTopicSchema } from '@foka-vote/shared';
import { requireParam } from '../../../lib/request-params.js';
import { parseInput } from '../../../lib/validation.js';
import {
  createContestTopic,
  deleteContestTopic,
  listContestTopics,
  updateContestTopic,
} from './service.js';

export async function list(_request: Request, response: Response): Promise<void> {
  const topics = await listContestTopics();
  response.json(topics);
}

export async function create(request: Request, response: Response): Promise<void> {
  const topic = await createContestTopic(parseInput(saveContestTopicSchema, request.body));
  response.status(201).json(topic);
}

export async function update(request: Request, response: Response): Promise<void> {
  const topic = await updateContestTopic(
    requireParam(request, 'id'),
    parseInput(saveContestTopicSchema, request.body),
  );
  response.json(topic);
}

export async function remove(request: Request, response: Response): Promise<void> {
  await deleteContestTopic(requireParam(request, 'id'));
  response.status(204).end();
}
