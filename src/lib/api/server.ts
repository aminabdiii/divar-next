const serverBase = (process.env.API_URL ?? 'http://127.0.0.1:4180').replace(/\/+$/, '');

type ServerFetchOptions = {
  token?: string;
  query?: Record<string, string | number | boolean | undefined>;
  revalidate?: number;
};

/** Server-only API helper for metadata and streamed initial data. Never import in Client Components. */
export async function serverFetch<T>(
  path: string,
  { token, query, revalidate }: ServerFetchOptions = {},
): Promise<T> {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value === undefined || value === '') continue;
    params.set(key, String(value));
  }
  const search = params.toString();
  const url = `${serverBase}${normalizedPath}${search ? `?${search}` : ''}`;
  const response = await fetch(url, {
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    cache: revalidate === undefined ? 'no-store' : undefined,
    next: revalidate === undefined ? undefined : { revalidate },
  });

  if (!response.ok) {
    throw new Error(`API request failed with status ${response.status}`);
  }

  const payload = (await response.json()) as { data: T };
  return payload.data;
}
