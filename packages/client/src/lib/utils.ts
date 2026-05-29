import { clsx, type ClassValue } from 'clsx';

/** Tailwind 类名合并工具 */
export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}
