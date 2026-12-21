import type { Request, Response } from 'express';
import { createContestSchema, updateContestSchema } from '@foka-vote/shared';
import { parseListQuery } from '../../../lib/list-query.js';
import { requireParam } from '../../../lib/request-params.js';
import { parseInput } from '../../../lib/validation.js';
import {
  createContest,
  deleteContest,
  getContestById,
  listContests,
  updateContest,
} from './service.js';

export async function create(request: Request, response: Response): Promise<void> {
  const input = parseInput(createContestSchema, request.body);
  const contest = await createContest(input);
  response.status(201).json(contest);
}

export async function list(request: Request, response: Response): Promise<void> {
  const contests = await listContests(parseListQuery(request.query));
  response.json(contests);
}

export async function getOne(request: Request, response: Response): Promise<void> {
  const contest = await getContestById(requireParam(request, 'id'));
  response.json(contest);
}

export async function update(request: Request, response: Response): Promise<void> {
  const input = parseInput(updateContestSchema, request.body);
  const contest = await updateContest(requireParam(request, 'id'), input);
  response.json(contest);
}

export async function remove(request: Request, response: Response): Promise<void> {
  await deleteContest(requireParam(request, 'id'));
  response.status(204).end();
}
