// أدوات مساعدة عامة
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/** دمج أصناف Tailwind بأمان (يحل تعارض الأصناف) */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

/** تنسيق وقت المباراة (HH:mm) من طابع زمني ISO */
export function formatMatchTime(isoDate: string): string {
  try {
    return new Intl.DateTimeFormat('ar', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(new Date(isoDate));
  } catch {
    return '--:--';
  }
}

/** تنسيق التاريخ بصيغة YYYY-MM-DD */
export function toDateString(date: Date): string {
  return date.toISOString().split('T')[0];
}
