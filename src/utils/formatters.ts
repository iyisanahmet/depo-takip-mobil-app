import { format, parseISO, isToday, isYesterday } from 'date-fns';
import { tr } from 'date-fns/locale';

export function formatDate(dateString: string): string {
  const date = parseISO(dateString);
  if (isToday(date)) return `Bugün ${format(date, 'HH:mm')}`;
  if (isYesterday(date)) return `Dün ${format(date, 'HH:mm')}`;
  return format(date, 'd MMM yyyy HH:mm', { locale: tr });
}

export function formatShortDate(dateString: string): string {
  return format(parseISO(dateString), 'd MMM', { locale: tr });
}

export function formatStockMovementType(type: string): string {
  const labels: Record<string, string> = {
    in: 'Giriş',
    out: 'Çıkış',
    transfer: 'Transfer',
    adjustment: 'Düzeltme',
  };
  return labels[type] ?? type;
}

export function formatQuantity(qty: number, unit: string): string {
  return `${qty} ${unit}`;
}
