import { queryOptions } from '@tanstack/react-query'

import { db } from '../db'

import Workout from '@/models/workout'

const fetchWorkouts = async (): Promise<Workout[]> => {
  return await db.select('SELECT * FROM workouts')
}

export const fetchWorkoutsOptions = queryOptions({
  queryKey: ['workouts'],
  queryFn: fetchWorkouts,
  staleTime: Infinity,
})
