import { apiRequest } from '@/lib/http';
import type { AuthTokens, Me, RefreshResponse } from '@/types/api';

export function login(email: string, password: string): Promise<AuthTokens> {
  return apiRequest<AuthTokens>('/auth/login', {
    method: 'POST',
    body: { email, password },
    auth: false,
  });
}

export function refresh(refreshToken: string): Promise<RefreshResponse> {
  return apiRequest<RefreshResponse>('/auth/refresh', {
    method: 'POST',
    body: { refreshToken },
    auth: false,
  });
}

export function fetchMe(): Promise<Me> {
  return apiRequest<Me>('/users/me');
}
