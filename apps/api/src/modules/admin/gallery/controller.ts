import type { Request, Response } from 'express';
import {
  albumVisibilitySchema,
  createAlbumSchema,
  updateAlbumPhotoSchema,
  updateAlbumSchema,
} from '@foka-vote/shared';
import { parseListQuery } from '../../../lib/list-query.js';
import { requireParam } from '../../../lib/request-params.js';
import { parseInput } from '../../../lib/validation.js';
import {
  createAdminAlbum,
  deleteAdminAlbum,
  deleteAdminAlbumPhoto,
  getAdminAlbum,
  listAdminAlbumPhotos,
  listAdminAlbums,
  setAdminAlbumVisibility,
  setContestAlbumVisibility,
  updateAdminAlbum,
  updateAdminAlbumPhoto,
} from './service.js';

export async function list(request: Request, response: Response): Promise<void> {
  const albums = await listAdminAlbums(parseListQuery(request.query));
  response.json(albums);
}

export async function getOne(request: Request, response: Response): Promise<void> {
  const album = await getAdminAlbum(requireParam(request, 'id'));
  response.json(album);
}

export async function create(request: Request, response: Response): Promise<void> {
  const album = await createAdminAlbum(parseInput(createAlbumSchema, request.body));
  response.status(201).json(album);
}

export async function update(request: Request, response: Response): Promise<void> {
  const album = await updateAdminAlbum(
    requireParam(request, 'id'),
    parseInput(updateAlbumSchema, request.body),
  );
  response.json(album);
}

export async function setVisibility(request: Request, response: Response): Promise<void> {
  const album = await setAdminAlbumVisibility(
    requireParam(request, 'id'),
    parseInput(albumVisibilitySchema, request.body).hidden,
  );
  response.json(album);
}

export async function remove(request: Request, response: Response): Promise<void> {
  await deleteAdminAlbum(requireParam(request, 'id'));
  response.status(204).end();
}

export async function setContestVisibility(request: Request, response: Response): Promise<void> {
  const album = await setContestAlbumVisibility(
    requireParam(request, 'contestId'),
    parseInput(albumVisibilitySchema, request.body).hidden,
  );
  response.json(album);
}

export async function listPhotos(request: Request, response: Response): Promise<void> {
  const photos = await listAdminAlbumPhotos(requireParam(request, 'id'));
  response.json(photos);
}

export async function updatePhoto(request: Request, response: Response): Promise<void> {
  const input = parseInput(updateAlbumPhotoSchema, request.body);
  const photo = await updateAdminAlbumPhoto(
    requireParam(request, 'id'),
    requireParam(request, 'photoId'),
    input,
  );
  response.json(photo);
}

export async function removePhoto(request: Request, response: Response): Promise<void> {
  await deleteAdminAlbumPhoto(requireParam(request, 'id'), requireParam(request, 'photoId'));
  response.status(204).end();
}
