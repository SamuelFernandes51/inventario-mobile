export type Role = 'Admin' | 'Operador' | 'Visualizador' | 'SuperAdmin';

export type AssetStatus = 'available' | 'in_use' | 'maintenance' | 'discarded';

export type MovementType = 'delivery' | 'return' | 'transfer' | 'disposal';

export type ServiceOrderStatus = 'open' | 'in_progress' | 'finished' | 'canceled';

export type AuthTokens = {
  accessToken: string;
  refreshToken: string;
};

export type RefreshResponse = {
  accessToken: string;
};

/** Resposta de GET /users/me */
export type Me = {
  sub: number;
  username: string;
  pictureUrl: string | null;
  roles: Role[];
};

/** Item de GET /users/list */
export type UserListItem = {
  userId: number;
  username: string;
  pictureUrl: string | null;
  roles: string[];
};

export type AssetCategory = {
  categoryId: number;
  name: string;
  icon: string | null;
};

export type Category = {
  categoryId: number;
  name: string;
  description: string | null;
  icon: string | null;
  active: boolean;
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
};

export type SectorLocation = {
  id: number;
  currentSector: string;
  location: string;
  isActive: boolean;
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
};

/** Item de GET /assets/list e GET /assets/detail/:id */
export type Asset = {
  assetId: number;
  name: string;
  assetTag: string;
  serialNumber: string;
  model: string;
  description: string;
  location: string;
  currentSector: string;
  pictureUrl: string | null;
  qrcodeUrl: string | null;
  status: AssetStatus;
  active: boolean;
  hasActiveServiceOrder: boolean;
  ownerId: number | null;
  purchaseDate: string | null;
  warrantyDate: string | null;
  purchaseValue: number | null;
  categoryId: number;
  category: AssetCategory;
};

/** Resposta de GET /assets/publicdetail/:id */
export type PublicAsset = {
  name: string;
  model: string;
  description: string;
  serialNumber: string;
  location: string;
  currentSector: string;
  pictureUrl: string | null;
  status: AssetStatus;
  createdAt: string;
  purchaseDate: string | null;
  warrantyDate: string | null;
  purchaseValue: number | null;
  categoryId: number;
  category: { categoryId: number; name: string };
  owner: { username: string } | null;
};

export type Movement = {
  id: number;
  assetId: number;
  operatorId: number;
  ownerId: number | null;
  movementType: MovementType;
  previousStatus: AssetStatus;
  newStatus: AssetStatus;
  observation: string | null;
  createdAt: string;
  asset: { assetId: number; assetTag: string; name: string };
  operator: { userId: number; username: string };
  owner: { userId: number; username: string } | null;
};

export type ServiceOrderUser = {
  id: number;
  nome: string;
};

export type ServiceOrderCostItem = {
  id: number;
  description: string;
  amount: number;
  createAt: string;
};

export type ServiceOrder = {
  id: number;
  status: ServiceOrderStatus;
  assetId: number;
  requesterId: number;
  techId: number | null;
  finisherId: number | null;
  description: string;
  cancelDescription: string | null;
  finishObservation: string | null;
  cost: number | null;
  createdAt: string;
  finishedAt: string | null;
  requester: ServiceOrderUser | null;
  tech: ServiceOrderUser | null;
  fechadoPor: ServiceOrderUser | null;
  asset: {
    assetId: number;
    name: string;
    assetTag: string;
    serialNumber: string;
    model: string;
    description: string;
    ownerId: number | null;
  };
  costItems: ServiceOrderCostItem[];
};

export type CreateAssetPayload = {
  name: string;
  description: string;
  serialNumber: string;
  model: string;
  categoryId?: number;
  location?: string;
  currentSector?: string;
  purchaseValue?: number;
  purchaseDate?: string;
  warrantyDate?: string;
};

export type UpdateAssetPayload = Partial<CreateAssetPayload> & {
  active?: boolean;
};

export type CreateMovementPayload = {
  assetId: number;
  typeOf: MovementType;
  ownerId: number | null;
  observation?: string;
};

export type CreateServiceOrderPayload = {
  assetId: number;
  description: string;
};

export type LocalImage = {
  uri: string;
  name: string;
  type: string;
};
