import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(...inputs));
}
export const debounce = (callback: (...args: any[]) => any, wait: number) => {
  let timeoutId: number | null = null;
  return (...args: any[]) => {
    timeoutId && window.clearTimeout(timeoutId);
    timeoutId = window.setTimeout(() => {
      callback(...args);
    }, wait);
  };
}