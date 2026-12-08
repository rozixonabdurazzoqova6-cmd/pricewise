import { CurrencyCode } from '../types';

export const UZS_PER_USD = 12800;

export function formatMoney(
  amountUzs: number,
  currency: CurrencyCode = 'UZS',
  compact = false
): string {
  if (!Number.isFinite(amountUzs)) return currency === 'UZS' ? '0 UZS' : '$0';

  if (currency === 'USD') {
    const usd = amountUzs / UZS_PER_USD;
    if (compact) {
      if (Math.abs(usd) >= 1_000_000) return `$${(usd / 1_000_000).toFixed(2)}M`;
      if (Math.abs(usd) >= 1_000) return `$${(usd / 1_000).toFixed(1)}K`;
    }
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: usd < 100 ? 2 : 0,
      maximumFractionDigits: usd < 100 ? 2 : 0,
    }).format(usd);
  }

  if (compact) {
    if (Math.abs(amountUzs) >= 1_000_000_000) {
      return `${(amountUzs / 1_000_000_000).toFixed(2)}B UZS`;
    }
    if (Math.abs(amountUzs) >= 1_000_000) {
      return `${(amountUzs / 1_000_000).toFixed(2)}M UZS`;
    }
    if (Math.abs(amountUzs) >= 1_000) {
      return `${Math.round(amountUzs / 1_000)}K UZS`;
    }
  }

  return `${new Intl.NumberFormat('en-US', {
    maximumFractionDigits: 0,
  }).format(Math.round(amountUzs))} UZS`;
}

export function formatPercent(value: number, includeSign = true): string {
  if (!Number.isFinite(value)) return '0.0%';
  const sign = includeSign && value > 0 ? '+' : '';
  return `${sign}${value.toFixed(1)}%`;
}

export function calcPercentDelta(current: number, previous: number): number {
  if (!previous) return 0;
  return ((current - previous) / previous) * 100;
}

export function formatShortDate(dateStr: string): string {
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function downloadCSV(filename: string, headers: string[], rows: (string | number)[][]) {
  const escapeCell = (cell: string | number) => {
    const str = String(cell ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const csvContent = [
    headers.map(escapeCell).join(','),
    ...rows.map((r) => r.map(escapeCell).join(',')),
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function parseCSV(text: string): Record<string, string>[] {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length < 2) return [];
  const headers = lines[0].split(',').map((h) => h.trim().replace(/^"|"$/g, ''));
  return lines.slice(1).map((line) => {
    const values = line.split(',').map((v) => v.trim().replace(/^"|"$/g, ''));
    const record: Record<string, string> = {};
    headers.forEach((h, i) => {
      record[h] = values[i] ?? '';
    });
    return record;
  });
}
