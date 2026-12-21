import type { Request, Response } from 'express';
import { adminLoginSchema } from '@foka-vote/shared';
import { isProduction } from '../../config/env.js';
import { unauthorized } from '../../errors/app-error.js';
import { parseInput } from '../../lib/validation.js';
import {
  ADMIN_SESSION_COOKIE_NAME,
  ADMIN_SESSION_MAX_AGE_MS,
  verifyAdminPassword,
} from './service.js';

export function login(request: Request, response: Response): void {
  const { password } = parseInput(adminLoginSchema, request.body);

  if (!verifyAdminPassword(password)) {
    throw unauthorized('Invalid password');
  }

  response.cookie(ADMIN_SESSION_COOKIE_NAME, '1', {
    httpOnly: true,
    signed: true,
    sameSite: 'lax',
    secure: isProduction,
    maxAge: ADMIN_SESSION_MAX_AGE_MS,
  });
  response.status(204).end();
}

export function logout(_request: Request, response: Response): void {
  response.clearCookie(ADMIN_SESSION_COOKIE_NAME);
  response.status(204).end();
}

export function me(_request: Request, response: Response): void {
  response.json({ authenticated: true });
}
