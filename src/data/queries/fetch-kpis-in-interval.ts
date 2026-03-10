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
        SELECT *
        FROM check_ins c
        LEFT JOIN sessions s
          ON s.id = c.session_id
        WHERE 
          s.id IS NOT NULL
          AND s.performed_at >= $1
          AND s.performed_at <= $2
      `,
      [startDate, endDate],
    )) ?? []

  return {
    ...checkinsInInterval,
  }
}

export const fetchKpisInIntervalOptions = queryOptions({
  queryKey: ['kpi-interval'],
  queryFn: fetchKpisInInterval,
  staleTime: Infinity,
})
