import { apiRequest } from '@/lib/http';
import type {
  Asset,
  CreateAssetPayload,
  LocalImage,
  PublicAsset,
  UpdateAssetPayload,
} from '@/types/api';

function appendValue(form: FormData, key: string, value: string | number | undefined): void {
  if (value === undefined || value === '') return;
  form.append(key, String(value));
}

function buildFormData(payload: UpdateAssetPayload, image?: LocalImage | null): FormData {
  const form = new FormData();
  appendValue(form, 'name', payload.name);
  appendValue(form, 'description', payload.description);
  appendValue(form, 'serialNumber', payload.serialNumber);
  appendValue(form, 'model', payload.model);
  appendValue(form, 'categoryId', payload.categoryId);
  appendValue(form, 'location', payload.location);
  appendValue(form, 'currentSector', payload.currentSector);
  appendValue(form, 'purchaseValue', payload.purchaseValue);
  appendValue(form, 'purchaseDate', payload.purchaseDate);
  appendValue(form, 'warrantyDate', payload.warrantyDate);

  if (image) {
    form.append('file', {
      uri: image.uri,
      name: image.name,
      type: image.type,
    } as unknown as Blob);
  }
  return form;
}

export async function listAssets(): Promise<Asset[]> {
  const assets = await apiRequest<Asset[]>('/assets/list');
  return assets.map((asset) => ({ ...asset, qrcodeUrl: null }));
}

export function getAsset(assetId: number): Promise<Asset> {
  return apiRequest<Asset>(`/assets/detail/${assetId}`);
}

export function getPublicAsset(assetId: number): Promise<PublicAsset> {
  return apiRequest<PublicAsset>(`/assets/publicdetail/${assetId}`, { auth: false });
}

export function createAsset(
  payload: CreateAssetPayload,
  image?: LocalImage | null,
): Promise<Asset> {
  return apiRequest<Asset>('/assets/CreateAsset', {
    method: 'POST',
    formData: buildFormData(payload, image),
  });
}

export function updateAsset(
  assetId: number,
  payload: UpdateAssetPayload,
  image?: LocalImage | null,
): Promise<Asset> {
  return apiRequest<Asset>(`/assets/EditAsset/${assetId}`, {
    method: 'PATCH',
    formData: buildFormData(payload, image),
  });
}

export function setAssetActive(assetId: number, active: boolean): Promise<Asset> {
  return apiRequest<Asset>(`/assets/delete/${assetId}`, {
    method: 'PATCH',
    body: { active },
  });
}
