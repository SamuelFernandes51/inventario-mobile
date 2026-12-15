const BASE_URL = process.env.EXPO_PUBLIC_URL ?? '';

export class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

let accessToken: string | null = null;
let unauthorizedHandler: (() => void) | null = null;
let refreshHandler: (() => Promise<boolean>) | null = null;
let refreshInFlight: Promise<boolean> | null = null;

export function setAccessToken(token: string | null): void {
  accessToken = token;
}

export function setUnauthorizedHandler(handler: (() => void) | null): void {
  unauthorizedHandler = handler;
}

export function setRefreshHandler(handler: (() => Promise<boolean>) | null): void {
  refreshHandler = handler;
}

export function getApiBaseUrl(): string {
  return BASE_URL;
}

/** pictureUrl e afins chegam como caminho relativo ("/upload/..."). */
export function resolveMediaUrl(path: string | null): string | null {
  if (!path) return null;
  if (path.startsWith('http') || path.startsWith('data:') || path.startsWith('file:')) {
    return path;
  }
  return `${BASE_URL}${path}`;
}

type HttpMethod = 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';

type RequestOptions = {
  method?: HttpMethod;
  body?: unknown;
  formData?: FormData;
  auth?: boolean;
};

function extractMessage(payload: unknown): string | null {
  if (typeof payload === 'string' && payload.trim().length > 0) return payload;
  if (!payload || typeof payload !== 'object') return null;

  const record = payload as Record<string, unknown>;
  const message = record.message ?? record.error;

  if (typeof message === 'string' && message.trim().length > 0) return message;
  if (Array.isArray(message)) {
    const joined = message.filter((item): item is string => typeof item === 'string').join('\n');
    if (joined.length > 0) return joined;
  }
  return null;
}

async function readBody(response: Response): Promise<unknown> {
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return text;
  }
}

async function request<T>(
  path: string,
  options: RequestOptions,
  retryAfterRefresh: boolean,
): Promise<T> {
  const { method = 'GET', body, formData, auth = true } = options;

  const headers: Record<string, string> = { Accept: 'application/json' };
  if (auth && accessToken) headers.Authorization = `Bearer ${accessToken}`;

  let payload: RequestInit['body'];
  if (formData) {
    payload = formData;
  } else if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
    payload = JSON.stringify(body);
  }

  let response: Response;
  try {
    response = await fetch(`${BASE_URL}${path}`, { method, headers, body: payload });
  } catch {
    throw new ApiError(
      'Não foi possível conectar ao servidor. Verifique sua conexão e tente novamente.',
      0,
    );
  }

  if (response.status === 401 && auth) {
    let refreshed = false;
    if (retryAfterRefresh && refreshHandler) {
      if (!refreshInFlight) {
        refreshInFlight = Promise.resolve()
          .then(() => refreshHandler?.() ?? false)
          .catch(() => false)
          .finally(() => {
            refreshInFlight = null;
          });
      }
      refreshed = await refreshInFlight;
    }

    if (refreshed) {
      return request<T>(path, options, false);
    }
    unauthorizedHandler?.();
  }

  if (!response.ok) {
    const parsed = await readBody(response);
    const message = extractMessage(parsed);
    throw new ApiError(message ?? `Não foi possível concluir a operação (erro ${response.status}).`, response.status);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const parsed = await readBody(response);
  if (parsed === null) {
    return undefined as T;
  }
  if (typeof parsed === 'string') {
    throw new ApiError('Resposta inválida do servidor.', response.status);
  }
  return parsed as T;
}

export function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  return request<T>(path, options, true);
}

export function getErrorMessage(error: unknown): string {
  if (error instanceof ApiError) return error.message;
  if (error instanceof Error) return error.message;
  return 'Ocorreu um erro inesperado. Tente novamente.';
}
