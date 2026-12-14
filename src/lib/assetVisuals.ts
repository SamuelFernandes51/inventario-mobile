import type { ComponentProps } from 'react';
import type Feather from '@expo/vector-icons/Feather';

export type FeatherName = ComponentProps<typeof Feather>['name'];

const CATEGORY_ICON_RULES: { keywords: string[]; icon: FeatherName }[] = [
  { keywords: ['notebook', 'laptop', 'ultrabook'], icon: 'monitor' },
  { keywords: ['desktop', 'cpu', 'computador'], icon: 'monitor' },
  { keywords: ['monitor', 'display', 'tv'], icon: 'monitor' },
  { keywords: ['impressora', 'printer', 'scanner'], icon: 'printer' },
  { keywords: ['no-break', 'nobreak', 'estabilizador', 'energia'], icon: 'zap' },
  { keywords: ['telefone', 'celular', 'smartphone', 'phone'], icon: 'smartphone' },
  { keywords: ['tablet', 'ipad'], icon: 'tablet' },
  { keywords: ['servidor', 'server', 'storage', 'nas'], icon: 'server' },
  { keywords: ['roteador', 'switch', 'rede', 'network', 'wi-fi'], icon: 'wifi' },
  { keywords: ['camera', 'câmera', 'filmadora'], icon: 'camera' },
  { keywords: ['headset', 'fone', 'microfone'], icon: 'headphones' },
  { keywords: ['teclado', 'mouse', 'periférico', 'periferico'], icon: 'mouse-pointer' },
  { keywords: ['projetor', 'projector'], icon: 'video' },
];

export function categoryIcon(categoryName: string | null | undefined): FeatherName {
  if (!categoryName) return 'box';
  const normalized = categoryName.toLowerCase();
  const rule = CATEGORY_ICON_RULES.find(({ keywords }) =>
    keywords.some((keyword) => normalized.includes(keyword)),
  );
  return rule?.icon ?? 'box';
}
