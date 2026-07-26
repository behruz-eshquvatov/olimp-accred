import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function getCategoryBadgeStyle(categoryStr: string = '') {
  const upper = categoryStr.toUpperCase();
  if (upper.includes('ATHLETE') || upper.includes('SPORTCHI') || upper.includes('SPORT')) {
    return {
      className: 'bg-[#E0F2FE] text-[#0369A1] border border-[#BAE6FD] px-2.5 py-0.5 rounded-md text-[10px] font-extrabold tracking-wide uppercase inline-flex items-center shadow-2xs select-none',
      label: 'ATHLETE'
    };
  }
  if (upper.includes('VOLUNTEER') || upper.includes('KO\'NGILLI') || upper.includes('VOLUN')) {
    return {
      className: 'bg-[#D1FAE5] text-[#047857] border border-[#A7F3D0] px-2.5 py-0.5 rounded-md text-[10px] font-extrabold tracking-wide uppercase inline-flex items-center shadow-2xs select-none',
      label: 'VOLUNTEER'
    };
  }
  if (upper.includes('VIP')) {
    return {
      className: 'bg-[#FEF3C7] text-[#B45309] border border-[#FDE68A] px-2.5 py-0.5 rounded-md text-[10px] font-extrabold tracking-wide uppercase inline-flex items-center shadow-2xs select-none',
      label: 'VIP GUEST'
    };
  }
  if (upper.includes('MEDIA') || upper.includes('PRESS') || upper.includes('MATBUOT')) {
    return {
      className: 'bg-[#EDE9FE] text-[#6D28D9] border border-[#DDD6FE] px-2.5 py-0.5 rounded-md text-[10px] font-extrabold tracking-wide uppercase inline-flex items-center shadow-2xs select-none',
      label: 'MEDIA / PRESS'
    };
  }
  if (upper.includes('COACH') || upper.includes('MURABBIIY')) {
    return {
      className: 'bg-[#CCFBF1] text-[#0F766E] border border-[#99F6E4] px-2.5 py-0.5 rounded-md text-[10px] font-extrabold tracking-wide uppercase inline-flex items-center shadow-2xs select-none',
      label: 'COACH'
    };
  }
  if (upper.includes('STAFF') || upper.includes('HAKAM') || upper.includes('REFEREE') || upper.includes('ORGANIZER') || upper.includes('XODIM')) {
    return {
      className: 'bg-[#F1F5F9] text-[#334155] border border-[#E2E8F0] px-2.5 py-0.5 rounded-md text-[10px] font-extrabold tracking-wide uppercase inline-flex items-center shadow-2xs select-none',
      label: upper.includes('REFEREE') || upper.includes('HAKAM') ? 'REFEREE' : 'STAFF / ORGANIZER'
    };
  }
  return {
    className: 'bg-[#E0F2FE] text-[#0369A1] border border-[#BAE6FD] px-2.5 py-0.5 rounded-md text-[10px] font-extrabold tracking-wide uppercase inline-flex items-center shadow-2xs select-none',
    label: categoryStr || 'ATHLETE'
  };
}
