import { apiRequest } from '@/lib/http';
import type {
  CreateServiceOrderPayload,
  ServiceOrder,
  ServiceOrderStatus,
} from '@/types/api';

export function listServiceOrders(
  status?: ServiceOrderStatus | 'ALL',
): Promise<ServiceOrder[]> {
  const query = status ? `?status=${status}` : '';
  return apiRequest<ServiceOrder[]>(`/serviceorders${query}`);
}

export function getServiceOrder(id: number): Promise<ServiceOrder> {
  return apiRequest<ServiceOrder>(`/serviceorders/${id}`);
}

export function createServiceOrder(payload: CreateServiceOrderPayload): Promise<ServiceOrder> {
  return apiRequest<ServiceOrder>('/serviceorders', {
    method: 'POST',
    body: payload,
  });
}

export function takeServiceOrder(id: number): Promise<ServiceOrder> {
  return apiRequest<ServiceOrder>(`/serviceorders/${id}/take`, { method: 'PATCH' });
}

export type FinishServiceOrderPayload = {
  assetDestiny: 'available' | 'in_use' | 'discarded';
  observation?: string;
  cost?: number;
};

export function finishServiceOrder(
  id: number,
  payload: FinishServiceOrderPayload,
): Promise<ServiceOrder> {
  return apiRequest<ServiceOrder>(`/serviceorders/${id}/finish`, {
    method: 'PATCH',
    body: payload,
  });
}

export function cancelServiceOrder(id: number, description: string): Promise<ServiceOrder> {
  return apiRequest<ServiceOrder>(`/serviceorders/${id}/cancel`, {
    method: 'PATCH',
    body: { description },
  });
}
