import { queryOptions } from '@tanstack/react-query'

import { db } from '../db'

import CheckIn from '@/models/checkin'

interface FetchCheckInsOptions {
  date: Date
}

const fetchCheckIns = async (opts: FetchCheckInsOptions): Promise<CheckIn> => {
  const start = new Date(opts.date)
  start.setHours(0, 0, 0, 0)

  const end = new Date(start)
  end.setDate(end.getDate() + 1)

  const checkins: CheckIn[] = await db.select(
    'SELECT * FROM check_ins WHERE date >= $1 AND date < $2 LIMIT 1',
    [start, end],
  )

  if (checkins.length === 0) {
    throw new Error('Settings were not defined.')
  }

  return checkins[0]
}

export const fetchCheckInsOptions = (opts: FetchCheckInsOptions) =>
  queryOptions({
    queryKey: ['check-ins'],
    queryFn: () => fetchCheckIns(opts),
    staleTime: Infinity,
  })
