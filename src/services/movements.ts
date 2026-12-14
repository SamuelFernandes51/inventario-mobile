import { apiRequest } from '@/lib/http';
import type { CreateMovementPayload, Movement } from '@/types/api';

export function listAllMovements(): Promise<Movement[]> {
  return apiRequest<Movement[]>('/movements/ListAllMovements');
}

export function listAssetMovements(assetId: number): Promise<Movement[]> {
  return apiRequest<Movement[]>(`/movements/ListMovements?assetId=${assetId}`);
}

export function createMovement(payload: CreateMovementPayload): Promise<Movement> {
  return apiRequest<Movement>('/movements/CreateMovement', {
    method: 'POST',
    body: payload,
  });
}
