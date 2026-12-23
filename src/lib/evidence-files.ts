/**
 * Checks evidence uploads by their content (not the name the browser sends) and
 * removes metadata such as camera location before anything is stored.
 */

/** Vercel rejects request bodies over 4.5 MB, so files stay under that. */
export const MAX_EVIDENCE_BYTES = 4 * 1024 * 1024;

export type EvidenceType = 'image/jpeg' | 'image/png';

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const PNG_METADATA_CHUNKS = new Set(['eXIf', 'tEXt', 'zTXt', 'iTXt', 'tIME']);

export function detectType(data: Buffer): EvidenceType | null {
  if (data.length > 3 && data[0] === 0xff && data[1] === 0xd8 && data[2] === 0xff) return 'image/jpeg';
  if (data.length > 8 && data.subarray(0, 8).equals(PNG_SIGNATURE)) return 'image/png';
  return null;
}

/** Drops APP1-APP15 and comment segments, keeping APP0 (JFIF). Returns null if malformed. */
export function stripJpeg(data: Buffer): Buffer | null {
  const keep: Buffer[] = [data.subarray(0, 2)];
  let i = 2;
  while (i + 4 <= data.length) {
    if (data[i] !== 0xff) return null;
    const marker = data[i + 1];
    if (marker === 0xff) {
      i += 1;
      continue;
    }
    // Start of scan: compressed image data follows. Cut anything after the end marker.
    if (marker === 0xda) {
      const end = data.lastIndexOf(Buffer.from([0xff, 0xd9]));
      if (end < i) return null;
      keep.push(data.subarray(i, end + 2));
      return Buffer.concat(keep);
    }
    const length = data.readUInt16BE(i + 2);
    if (length < 2 || i + 2 + length > data.length) return null;
    const isMetadata = (marker >= 0xe1 && marker <= 0xef) || marker === 0xfe;
    if (!isMetadata) keep.push(data.subarray(i, i + 2 + length));
    i += 2 + length;
  }
  return null;
}

/** Drops text, time and EXIF chunks. Returns null if malformed. */
export function stripPng(data: Buffer): Buffer | null {
  const keep: Buffer[] = [data.subarray(0, 8)];
  let i = 8;
  while (i + 12 <= data.length) {
    const length = data.readUInt32BE(i);
    const type = data.toString('latin1', i + 4, i + 8);
    const end = i + 12 + length;
    if (end > data.length) return null;
    if (!PNG_METADATA_CHUNKS.has(type)) keep.push(data.subarray(i, end));
    if (type === 'IEND') return Buffer.concat(keep);
    i = end;
  }
  return null;
}

export function sanitizeEvidence(data: Buffer): { data: Buffer; mimeType: EvidenceType } | null {
  if (data.length === 0 || data.length > MAX_EVIDENCE_BYTES) return null;
  const mimeType = detectType(data);
  if (!mimeType) return null;
  const clean = mimeType === 'image/jpeg' ? stripJpeg(data) : stripPng(data);
  return clean ? { data: clean, mimeType } : null;
}
