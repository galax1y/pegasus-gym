import Database from '@tauri-apps/plugin-sql'
import { queryOptions } from '@tanstack/react-query'

import Exercise from '@/models/exercise'

const fetchExercises = async (): Promise<Exercise[]> => {
  const db = await Database.load('sqlite:pegasus_gym.db')
  return await db.select('SELECT * FROM exercises')
}

export const fetchExercisesOptions = queryOptions({
  queryKey: ['exercises'],
  queryFn: fetchExercises,
  staleTime: Infinity,
})
