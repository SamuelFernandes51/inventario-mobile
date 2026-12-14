import { useMemo } from 'react';
import { useAuth } from '@/contexts/AuthContext';

export type Permissions = {
  roles: string[];
  isAdmin: boolean;
  isOperator: boolean;
  isViewer: boolean;
  canManageAssets: boolean;
  canCreateMovement: boolean;
  canCreateServiceOrder: boolean;
  canManageServiceOrders: boolean;
  canChangeRoles: boolean;
};

/**
 * Regras do back-end:
 * - Admin/SuperAdmin e Operador criam/editem ativos, movimentam e abrem/fecham OS.
 * - Visualizador apenas consulta (somente ativos vinculados a ele).
 */
export function usePermissions(): Permissions {
  const { user } = useAuth();

  return useMemo(() => {
    const roles = user?.roles ?? [];
    const isAdmin = roles.includes('Admin') || roles.includes('SuperAdmin');
    const isOperator = roles.includes('Operador');
    const isViewer = roles.includes('Visualizador') && !isAdmin && !isOperator;

    return {
      roles,
      isAdmin,
      isOperator,
      isViewer,
      canManageAssets: isAdmin || isOperator,
      canCreateMovement: isAdmin || isOperator,
      canCreateServiceOrder: true,
      canManageServiceOrders: isAdmin || isOperator,
      canChangeRoles: isAdmin,
    };
  }, [user]);
}
