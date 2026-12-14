import { apiRequest } from '@/lib/http';
import type { Category } from '@/types/api';

export function listCategories(): Promise<Category[]> {
  return apiRequest<Category[]>('/category/ListCategory', { auth: false });
}
