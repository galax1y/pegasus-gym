import { queryOptions } from '@tanstack/react-query'

import { db } from '../db'

import Workout from '@/models/workout'

export type WorkoutWithExercise = Workout & {
  exercise_ids: number[]
}

type FetchWorkoutsWithExercisesSqlResponse = Workout & { exercise_ids: string }

const fetchWorkoutsWithExercises = async (): Promise<WorkoutWithExercise[]> => {
  const response: FetchWorkoutsWithExercisesSqlResponse[] = await db.select(`
    SELECT
      id,
      title,
      description,
      GROUP_CONCAT(exercise_id, ',') AS exercise_ids
    FROM (
      SELECT
        w.id,
        w.title,
        w.description,
        we.exercise_id
      FROM workouts w
      JOIN workout_exercises we ON we.workout_id = w.id
      ORDER BY we.exercise_id
    )
    GROUP BY id, title, description;
  `)

  const result = response.map((r) => ({
    id: r.id,
    description: r.description,
    title: r.title,
    exercise_ids: r.exercise_ids.split(',').map(Number),
  }))

  console.log('workouts with exercises:', result)

  return result
}

export const fetchWorkoutsWithExercisesOptions = queryOptions({
  queryKey: ['workout-with-exercises'],
  queryFn: fetchWorkoutsWithExercises,
  staleTime: Infinity,
})
