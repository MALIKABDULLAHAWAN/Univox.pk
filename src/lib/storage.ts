/**
 * Private file storage on local disk, outside the public folder. A serverless
 * host has no durable disk, so swap this for a private bucket before deploying there.
 */
import { randomBytes } from 'node:crypto';
import { mkdir, readFile, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { ApiError } from '@/lib/api';
import { MAX_EVIDENCE_BYTES, sanitizeEvidence } from '@/lib/evidence-files';

const root = () => path.resolve(/*turbopackIgnore: true*/ process.env.EVIDENCE_DIR ?? '.data/evidence');
const resolve = (name: string) => path.join(root(), path.basename(name));

export async function saveImage(file: File) {
  if (file.size > MAX_EVIDENCE_BYTES) throw new ApiError(413, 'Images must be 5 MB or smaller');
  const clean = sanitizeEvidence(Buffer.from(await file.arrayBuffer()));
  if (!clean) throw new ApiError(415, 'Only JPEG or PNG images are accepted');
  const name = `${randomBytes(16).toString('hex')}.${clean.mimeType === 'image/png' ? 'png' : 'jpg'}`;
  await mkdir(root(), { recursive: true });
  await writeFile(resolve(name), clean.data, { mode: 0o600 });
  return { name, mimeType: clean.mimeType };
}

export const readImage = (name: string) => readFile(resolve(name));
export const deleteImage = (name: string) => unlink(resolve(name)).catch(() => undefined);

export function imageResponse(data: Buffer, mimeType: string) {
  return new Response(new Uint8Array(data), {
    headers: {
      'Content-Type': mimeType,
      'Cache-Control': 'private, no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
