import { z } from 'zod';
import { MAX_ALBUM_DESCRIPTION_LENGTH, MAX_ALBUM_TITLE_LENGTH } from './constants.js';
import type { SubmissionPhotoDto } from './upload.js';
import { accessCode, maxLengthMessage, optionalText, requiredText } from './validation.js';

export type AlbumKind = 'CONTEST' | 'STANDALONE';

export interface GalleryPreviewImageDto {
  id: string;
  title: string | null;
  description: string | null;
  previewUrl: string;
  width: number | null;
  height: number | null;
  author: string | null;
}

export interface GalleryAlbumPreviewDto {
  id: string;
  thumbUrl: string;
  label: string | null;
  images: GalleryPreviewImageDto[];
}

export interface GalleryAlbumDto {
  kind: AlbumKind;
  id: string;
  slug: string;
  title: string;
  description: string | null;
  createdAt: string;
  itemCount: number;
  previews: GalleryAlbumPreviewDto[];
}

export interface AlbumPhotoDto {
  id: string;
  authorName: string;
  title: string | null;
  description: string | null;
  fullUrl: string;
  previewUrl: string;
  thumbUrl: string;
  width: number | null;
  height: number | null;
  createdAt: string;
}

export interface AlbumSubmissionDto {
  id: string;
  authorName: string;
  createdAt: string;
  photos: AlbumPhotoDto[];
}

export interface AlbumDetailDto {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  createdAt: string;
  hasAccessCode: boolean;
  canUpload: boolean;
  submissions: AlbumSubmissionDto[];
}

export const createAlbumSchema = z.object({
  title: requiredText.max(MAX_ALBUM_TITLE_LENGTH, maxLengthMessage(MAX_ALBUM_TITLE_LENGTH)),
  description: optionalText(MAX_ALBUM_DESCRIPTION_LENGTH),
  accessCode,
});

export const updateAlbumSchema = createAlbumSchema.partial();

export type CreateAlbumDto = z.infer<typeof createAlbumSchema>;
export type UpdateAlbumDto = z.infer<typeof updateAlbumSchema>;

export const albumVisibilitySchema = z.object({ hidden: z.boolean() });

export type AlbumVisibilityDto = z.infer<typeof albumVisibilitySchema>;

export interface CreateAlbumSubmissionDto {
  firstName: string;
  lastName: string;
  rulesAccepted: true;
  photos: SubmissionPhotoDto[];
}

export interface AdminAlbumDto {
  kind: AlbumKind;
  id: string;
  slug: string;
  title: string;
  description: string | null;
  createdAt: string;
  accessCode: string | null;
  hidden: boolean;
  itemCount: number;
  coverThumbUrl: string | null;
}

export interface AdminAlbumPhotoDto extends AlbumPhotoDto {
  firstName: string;
  lastName: string;
  rulesAcceptedAt: string;
}

export const updateAlbumPhotoSchema = z.object({
  title: optionalText(MAX_ALBUM_TITLE_LENGTH),
  description: optionalText(MAX_ALBUM_DESCRIPTION_LENGTH),
});

export type UpdateAlbumPhotoDto = z.infer<typeof updateAlbumPhotoSchema>;

/** Admin-only: the gallery access code is never exposed through the public API. */
