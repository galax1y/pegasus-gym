import { queryOptions } from '@tanstack/react-query'

import { db } from '../db'

import Session from '@/models/session'

const fetchSessions = async (): Promise<Session[]> => {
  return await db.select('SELECT * FROM sessions')
}

export const fetchSessionsOptions = queryOptions({
  queryKey: ['sessions'],
  queryFn: fetchSessions,
  staleTime: Infinity,
})
