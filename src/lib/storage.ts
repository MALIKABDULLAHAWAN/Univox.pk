/**
 * Private file storage. A hosted deployment uses a private Supabase Storage
 * bucket; local development writes to a folder outside public/. A serverless
 * host has no durable disk, so production refuses uploads without a bucket.
 */
import { randomBytes } from 'node:crypto';
import { mkdir, readFile, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { ApiError } from '@/lib/api';
import { MAX_EVIDENCE_BYTES, sanitizeEvidence } from '@/lib/evidence-files';
import { supabaseKey } from '@/lib/server-env';
import { supabaseStorage } from '@/lib/supabase-storage';

const root = () => path.resolve(/*turbopackIgnore: true*/ process.env.EVIDENCE_DIR ?? '.data/evidence');
const resolve = (name: string) => path.join(root(), path.basename(name));

const localStorage = {
  async put(name: string, data: Buffer) {
    await mkdir(root(), { recursive: true });
    await writeFile(resolve(name), data, { mode: 0o600 });
  },
  get: (name: string) => readFile(resolve(name)),
  remove: (name: string) => unlink(resolve(name)),
};

function backend() {
  const { SUPABASE_URL, SUPABASE_BUCKET, NODE_ENV } = process.env;
  const key = supabaseKey();
  if (SUPABASE_URL && key) {
    return supabaseStorage({ url: SUPABASE_URL, key, bucket: SUPABASE_BUCKET || 'evidence' });
  }
  if (NODE_ENV === 'production') throw new ApiError(503, 'File uploads are not set up yet');
  return localStorage;
}

export async function saveImage(file: File) {
  if (file.size > MAX_EVIDENCE_BYTES) throw new ApiError(413, 'Images must be 4 MB or smaller');
  const clean = sanitizeEvidence(Buffer.from(await file.arrayBuffer()));
  if (!clean) throw new ApiError(415, 'Only JPEG or PNG images are accepted');
  const name = `${randomBytes(16).toString('hex')}.${clean.mimeType === 'image/png' ? 'png' : 'jpg'}`;
  await backend().put(name, clean.data, clean.mimeType);
  return { name, mimeType: clean.mimeType };
}

export const readImage = (name: string) => backend().get(name);

/** Deleting is best effort: a leftover private file must not block a decision. */
export async function deleteImage(name: string) {
  try {
    await backend().remove(name);
  } catch (error) {
    console.error('Could not delete a stored file:', error);
  }
}

export function imageResponse(data: Buffer, mimeType: string) {
  return new Response(new Uint8Array(data), {
    headers: {
      'Content-Type': mimeType,
      'Cache-Control': 'private, no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
