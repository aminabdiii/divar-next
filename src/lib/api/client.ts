const directBase = (process.env.NEXT_PUBLIC_API_URL ?? '').replace(/\/+$/, '');

/** Browser-facing API base. Empty NEXT_PUBLIC_API_URL uses the same-origin Next.js rewrite. */
export const API_BASE = directBase || '/backend';

export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

type QueryValue = string | number | boolean | undefined | null;

export type ApiRequestOptions = Omit<RequestInit, 'body'> & {
  token?: string | null;
  query?: Record<string, QueryValue>;
  json?: unknown;
  body?: BodyInit;
};

export function buildApiUrl(
  path: string,
  query?: Record<string, QueryValue>,
  base = API_BASE,
): string {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const url = `${base}${normalizedPath}`;
  if (!query) return url;

  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === null || value === '') continue;
    params.set(key, String(value));
  }
  const search = params.toString();
  return search ? `${url}?${search}` : url;
}

function errorMessage(status: number, message: string) {
  if (message) return message;
  const fallbacks: Record<number, string> = {
    400: 'درخواست نامعتبر است.',
    401: 'برای ادامه باید وارد حساب خود شوید.',
    403: 'دسترسی به این بخش مجاز نیست.',
    404: 'موردی پیدا نشد.',
    409: 'این عملیات با داده‌های موجود تداخل دارد.',
    413: 'حجم یا تعداد فایل‌های ارسالی بیش از حد مجاز است.',
    429: 'تعداد درخواست‌ها زیاد بود؛ کمی بعد دوباره تلاش کنید.',
    503: 'سرویس موردنیاز در حال حاضر در دسترس نیست.',
  };
  return fallbacks[status] ?? (status >= 500 ? 'خطای سرور رخ داد.' : 'درخواست انجام نشد.');
}

export async function apiFetch<T>(
  path: string,
  { token, query, json, headers, body, ...init }: ApiRequestOptions = {},
): Promise<T> {
  const requestHeaders = new Headers(headers);
  if (token) requestHeaders.set('Authorization', `Bearer ${token}`);
  if (json !== undefined) {
    requestHeaders.set('Content-Type', 'application/json');
  }

  let response: Response;
  try {
    response = await fetch(buildApiUrl(path, query), {
      ...init,
      headers: requestHeaders,
      body: json !== undefined ? JSON.stringify(json) : body,
      cache: init.cache ?? 'no-store',
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') throw error;
    throw new ApiError(0, 'ارتباط با سرور برقرار نشد. اتصال خود را بررسی و دوباره تلاش کنید.');
  }

  let payload: unknown = null;
  const contentType = response.headers.get('content-type') ?? '';
  if (contentType.includes('application/json')) {
    try {
      payload = await response.json();
    } catch {
      payload = null;
    }
  }

  if (!response.ok) {
    const message =
      typeof payload === 'object' && payload !== null && 'message' in payload
        ? Array.isArray(payload.message)
          ? String(payload.message[0] ?? '')
          : String(payload.message ?? '')
        : '';
    if (response.status === 401 && token && typeof window !== 'undefined') {
      window.dispatchEvent(new Event('divar:unauthorized'));
    }
    throw new ApiError(response.status, errorMessage(response.status, message));
  }

  if (
    typeof payload === 'object' &&
    payload !== null &&
    'success' in payload &&
    'data' in payload
  ) {
    return (payload as { data: T }).data;
  }

  return payload as T;
}
