import { addDays } from 'date-fns'
import { queryOptions } from '@tanstack/react-query'

import { db } from '../db'

import CheckIn from '@/models/checkin'

const fetchKpisInInterval = async (): Promise<CheckIn[]> => {
  const referenceDate = new Date()

  const startDate = addDays(referenceDate, -45)
  const endDate = addDays(referenceDate, 45)

  const checkinsInInterval: CheckIn[] =
    (await db.select(
      `
        SELECT
          c.id,
          c.date,
          c.weight,
          c.meal_count,
          c.session_id
        FROM check_ins c
        WHERE
          c.date >= $1
          AND c.date <= $2
        ORDER BY c.date ASC
      `,
      [
        startDate.toISOString().split('T')[0],
        endDate.toISOString().split('T')[0],
      ],
    )) ?? []

  return checkinsInInterval
}

export const fetchKpisInIntervalOptions = queryOptions({
  queryKey: ['kpi-interval'],
  queryFn: fetchKpisInInterval,
  staleTime: Infinity,
})
