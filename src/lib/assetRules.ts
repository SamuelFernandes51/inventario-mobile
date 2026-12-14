import type { AssetStatus, MovementType } from '@/types/api';

type MovementRule = {
  from: AssetStatus[];
  to: AssetStatus;
  needsOwner: boolean;
  label: string;
  description: string;
};

/** Espelha src/movements/types/rules.ts do back-end. */
export const MOVEMENT_RULES: Record<MovementType, MovementRule> = {
  delivery: {
    from: ['available'],
    to: 'in_use',
    needsOwner: true,
    label: 'Entrega',
    description: 'Ativo sai do estoque e passa para um responsável.',
  },
  return: {
    from: ['in_use'],
    to: 'available',
    needsOwner: false,
    label: 'Devolução',
    description: 'Responsável devolve o ativo, que volta ao estoque.',
  },
  transfer: {
    from: ['in_use'],
    to: 'in_use',
    needsOwner: true,
    label: 'Transferência',
    description: 'Ativo muda de responsável sem passar pelo estoque.',
  },
  disposal: {
    from: ['available', 'in_use', 'maintenance'],
    to: 'discarded',
    needsOwner: false,
    label: 'Descarte',
    description: 'Ativo é descartado e não pode mais ser movimentado.',
  },
};

export const MOVEMENT_TYPES: MovementType[] = ['delivery', 'return', 'transfer', 'disposal'];

export function allowedMovementTypes(status: AssetStatus): MovementType[] {
  return MOVEMENT_TYPES.filter((type) => MOVEMENT_RULES[type].from.includes(status));
}

export function canMoveAsset(status: AssetStatus): boolean {
  return allowedMovementTypes(status).length > 0;
}
