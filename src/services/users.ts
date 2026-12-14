import { apiRequest } from '@/lib/http';
import type { UserListItem } from '@/types/api';

export type CreateUserPayload = {
  username: string;
  email: string;
  password: string;
};

export function createUser(payload: CreateUserPayload): Promise<unknown> {
  return apiRequest<unknown>('/users/cadastro', {
    method: 'POST',
    body: payload,
    auth: false,
  });
}

export function listUsers(): Promise<UserListItem[]> {
  return apiRequest<UserListItem[]>('/users/list');
}
