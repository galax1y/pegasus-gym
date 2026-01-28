import { queryOptions } from '@tanstack/react-query'

import { db } from '../db'

import WorkoutExercise from '@/models/workout_exercise'

const fetchWorkoutExercises = async (): Promise<WorkoutExercise[]> => {
  return await db.select('SELECT * FROM workout_exercises')
}

export const fetchWorkoutExercisesOptions = queryOptions({
  queryKey: ['workout-exercises'],
  queryFn: () => fetchWorkoutExercises(),
})
