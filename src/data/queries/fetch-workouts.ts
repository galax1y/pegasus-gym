import Database from '@tauri-apps/plugin-sql'
import { queryOptions } from '@tanstack/react-query'

import Workout from '@/models/workout'

const fetchWorkouts = async (): Promise<Workout[]> => {
  const db = await Database.load('sqlite:pegasus_gym.db')
  return await db.select('SELECT * FROM workouts')
}

export const fetchWorkoutsOptions = queryOptions({
  queryKey: ['workouts'],
  queryFn: fetchWorkouts,
  staleTime: Infinity,
})
