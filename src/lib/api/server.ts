const serverBase = (process.env.API_URL ?? 'http://127.0.0.1:4180').replace(/\/+$/, '');

export class ServerApiError extends Error {
  readonly status: number;

  constructor(status: number, message = `API request failed with status ${status}`) {
    super(message);
    this.name = 'ServerApiError';
    this.status = status;
  }
}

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

  let response: Response;
  try {
    response = await fetch(url, {
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      cache: revalidate === undefined ? 'no-store' : undefined,
      next: revalidate === undefined ? undefined : { revalidate },
    });
  } catch {
    throw new ServerApiError(0, 'API request failed');
  }

  if (!response.ok) {
    throw new ServerApiError(response.status);
  }

  const payload = (await response.json()) as { data: T };
  return payload.data;
}
