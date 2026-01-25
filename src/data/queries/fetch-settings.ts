import { queryOptions } from '@tanstack/react-query'

import { db } from '../db'

import Settings from '@/models/settings'

export const fetchSettings = async (): Promise<Settings> => {
  const settings: Settings[] = await db.select(
    'SELECT * FROM user_settings LIMIT 1;',
  )

  if (settings.length === 0) {
    throw new Error('Settings were not defined.')
  }

  return settings[0]
}

export const fetchSettingsOptions = queryOptions({
  queryKey: ['settings'],
  queryFn: fetchSettings,
  staleTime: Infinity,
  gcTime: Infinity,
})
