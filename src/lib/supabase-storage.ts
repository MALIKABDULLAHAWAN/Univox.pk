/** The three Storage REST calls the app needs. No client library required. */

type Config = { url: string; key: string; bucket: string };

export function supabaseStorage({ url, key, bucket }: Config, send: typeof fetch = fetch) {
  const base = `${url.replace(/\/+$/, '')}/storage/v1/object`;
  // New "sb_secret_" keys go in apikey only. Older service_role keys are JWTs and
  // also need the Authorization header.
  const auth: Record<string, string> = { apikey: key };
  if (key.startsWith('eyJ')) auth.Authorization = `Bearer ${key}`;

  const call = async (address: string, init: RequestInit) => {
    const response = await send(address, { ...init, cache: 'no-store' });
    if (!response.ok) throw new Error(`Storage ${init.method} failed with status ${response.status}`);
    return response;
  };

  return {
    async put(name: string, data: Buffer, mimeType: string) {
      await call(`${base}/${bucket}/${name}`, {
        method: 'POST',
        headers: { ...auth, 'Content-Type': mimeType, 'x-upsert': 'false' },
        body: new Uint8Array(data),
      });
    },
    async get(name: string) {
      const response = await call(`${base}/${bucket}/${name}`, { method: 'GET', headers: auth });
      return Buffer.from(await response.arrayBuffer());
    },
    async remove(name: string) {
      await call(`${base}/${bucket}`, {
        method: 'DELETE',
        headers: { ...auth, 'Content-Type': 'application/json' },
        body: JSON.stringify({ prefixes: [name] }),
      });
    },
  };
}
