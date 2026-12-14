import { apiRequest } from '@/lib/http';
import type { SectorLocation } from '@/types/api';

export function listSectorLocations(): Promise<SectorLocation[]> {
  return apiRequest<SectorLocation[]>('/sector-locations');
}
