import { queryOptions } from '@tanstack/react-query'
import { endOfMonth, endOfWeek, startOfMonth, startOfWeek } from 'date-fns'

import { db } from '../db'

import CheckIn from '@/models/checkin'
import Session from '@/models/session'

interface KpiResponse {
  weight_this_month: {
    first_checkin: CheckIn | null
    latest_checkin: CheckIn | null
  }
  workouts_this_month: number
  meal_amount_percentage: number
}

const fetchKpis = async (): Promise<KpiResponse> => {
  const referenceDate = new Date()
  const monthStart = startOfMonth(referenceDate)
  const monthEnd = endOfMonth(referenceDate)

  const workoutsThisMonth: Session[] =
    (await db.select(
      'SELECT * from sessions WHERE performed_at >= $1 AND performed_at <= $2',
      [monthStart, monthEnd],
    )) ?? []

  const firstCheckIn: CheckIn[] = await db.select(
    `
      SELECT *
      FROM check_ins
      WHERE date >= $1 AND date <= $2
      ORDER BY date ASC
      LIMIT 1
    `,
    [monthStart, monthEnd],
  )

  const lastCheckIn: CheckIn[] = await db.select(
    `
    SELECT *
    FROM check_ins
    WHERE date >= $1 AND date <= $2
    ORDER BY date DESC
    LIMIT 1
    `,
    [monthStart, monthEnd],
  )

  return {
    weight_this_month: {
      first_checkin: firstCheckIn.length > 0 ? firstCheckIn[0] : null,
      latest_checkin: lastCheckIn.length > 0 ? lastCheckIn[0] : null,
    },
    workouts_this_month: workoutsThisMonth.length,
    meal_amount_percentage: 0.0,
  }
}

export const fetchKpisOptions = queryOptions({
  queryKey: ['kpis'],
  queryFn: fetchKpis,
  staleTime: Infinity,
})
