import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(dateString: string) {
  return new Date(dateString).toLocaleDateString('ar-SA', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

export function slugify(text: string) {
  return text
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^\w-]+/g, '')
    .replace(/--+/g, '-')
    .trim()
}

export const ICON_MAP: Record<string, string> = {
  trophy: '🏆',
  rocket: '🚀',
  star: '⭐',
  code: '💻',
  mobile: '📱',
  award: '🎖️',
  heart: '❤️',
  fire: '🔥',
  lightning: '⚡',
  globe: '🌍',
  book: '📚',
  medal: '🥇',
}
