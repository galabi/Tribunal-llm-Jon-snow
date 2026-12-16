// Browser helpers. The access key is kept for this browser tab only.
export async function api<T>(path: string, key: string, payload?: unknown): Promise<T> {
  const response = await fetch(path, {
    method: payload ? "POST" : "GET",
    headers: key ? { "x-access-key": key } : {},
    body: payload ? JSON.stringify(payload) : undefined,
    cache: "no-store",
  });
  const data = await response.json().catch(() => ({ error: `Request failed (${response.status}).` }));
  if (!response.ok) throw new Error(data.error ?? `Request failed (${response.status}).`);
  return data as T;
}
