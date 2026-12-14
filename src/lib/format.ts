import type { AssetStatus } from '@/types/api';

export function formatDate(value: string | Date | null): string {
  if (!value) return '—';
  const date = typeof value === 'string' ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return '—';
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${day}/${month}/${date.getFullYear()}`;
}

export function formatDateTime(value: string | null): string {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${day}/${month} · ${hours}:${minutes}`;
}

export function formatCurrency(value: number | null): string {
  if (value === null || Number.isNaN(value)) return '—';
  const fixed = value.toFixed(2);
  const [integer, decimals] = fixed.split('.');
  const withDots = integer.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `R$ ${withDots},${decimals}`;
}

export function formatCount(count: number, singular: string, plural: string): string {
  return `${count} ${count === 1 ? singular : plural}`;
}

export const ASSET_STATUS_LABEL: Record<AssetStatus, string> = {
  available: 'Em estoque',
  in_use: 'Em uso',
  maintenance: 'Em manutenção',
  discarded: 'Descartado',
};

/** Converte "12,50" ou "12.50" em centavos (1250). */
export function parseCurrencyToCents(input: string): number | null {
  const normalized = input.replace(/\./g, '').replace(',', '.').trim();
  if (normalized.length === 0) return null;
  const parsed = Number(normalized);
  if (!Number.isFinite(parsed) || parsed < 0) return null;
  return Math.round(parsed * 100);
}

/** Converte "12,50" ou "12.50" em reais (12.5). */
export function parseCurrencyToNumber(input: string): number | null {
  const normalized = input.replace(/\./g, '').replace(',', '.').trim();
  if (normalized.length === 0) return null;
  const parsed = Number(normalized);
  if (!Number.isFinite(parsed) || parsed < 0) return null;
  return Math.round(parsed * 100) / 100;
}

/** Converte "dd/mm/aaaa" em ISO (aaaa-mm-dd). Retorna null se vazio ou inválido. */
export function parseBrazilianDate(input: string): string | null {
  const trimmed = input.trim();
  if (trimmed.length === 0) return null;
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(trimmed);
  if (!match) return null;
  const [, day, month, year] = match;
  const date = new Date(Number(year), Number(month) - 1, Number(day));
  if (date.getDate() !== Number(day) || date.getMonth() !== Number(month) - 1) return null;
  return date.toISOString();
}

export function isEmailValid(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());
}

export function isoDateToBrazilian(value: string | null): string {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${day}/${month}/${date.getFullYear()}`;
}
