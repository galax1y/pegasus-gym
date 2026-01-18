import { queryOptions } from '@tanstack/react-query'

import { db } from '../db'

import Exercise from '@/models/exercise'

const fetchExercises = async (): Promise<Exercise[]> => {
  return await db.select('SELECT * FROM exercises')
}

export const fetchExercisesOptions = queryOptions({
  queryKey: ['exercises'],
  queryFn: fetchExercises,
  staleTime: Infinity,
})
