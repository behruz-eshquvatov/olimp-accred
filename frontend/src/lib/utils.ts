import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function getCategoryBadgeStyle(categoryStr: string = '') {
  const upper = categoryStr.toUpperCase();
  const className = 'bg-slate-100 text-slate-700 px-2.5 py-0.5 rounded-xs text-[11px] font-bold tracking-wide inline-flex items-center select-none';

  if (upper.includes('ATHLETE') || upper.includes('SPORTCHI') || upper.includes('SPORT')) {
    return {
      className,
      label: categoryStr || 'Athlete'
    };
  }
  if (upper.includes('VOLUNTEER') || upper.includes('KO\'NGILLI') || upper.includes('VOLUN')) {
    return {
      className,
      label: categoryStr || 'Volunteer'
    };
  }
  if (upper.includes('VIP')) {
    return {
      className,
      label: categoryStr || 'VIP Guest'
    };
  }
  if (upper.includes('MEDIA') || upper.includes('PRESS') || upper.includes('MATBUOT')) {
    return {
      className,
      label: categoryStr || 'Media / Press'
    };
  }
  if (upper.includes('COACH') || upper.includes('MURABBIIY')) {
    return {
      className,
      label: categoryStr || 'Coach'
    };
  }
  if (upper.includes('STAFF') || upper.includes('HAKAM') || upper.includes('REFEREE') || upper.includes('ORGANIZER') || upper.includes('XODIM') || upper.includes('SECURITY')) {
    return {
      className,
      label: categoryStr || 'Staff / Security'
    };
  }
  return {
    className,
    label: categoryStr || 'Not assigned'
  };
}
