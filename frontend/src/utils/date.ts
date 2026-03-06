import { format as dateFnsFormat } from 'date-fns'
import { ru } from 'date-fns/locale/ru'
import { enUS } from 'date-fns/locale/en-US'
import i18n from '@/i18n'

const localeMap: Record<string, Locale> = {
  en: enUS,
  ru: ru,
  lez: ru,
}

function getDateLocale(): Locale {
  return localeMap[i18n.language] || enUS
}

export function formatDate(date: Date | string, pattern: string = 'PPP'): string {
  const d = typeof date === 'string' ? new Date(date) : date
  return dateFnsFormat(d, pattern, { locale: getDateLocale() })
}

export { getDateLocale }
