import { db } from '../db'

import { CreateWorkoutSchema } from '@/components/forms/create-workout-form'

export const createWorkout = async ({
  title,
  description,
  exercises,
}: CreateWorkoutSchema) => {
  const { lastInsertId } = await db.execute(
    `
      INSERT INTO workouts (title, description) VALUES
      ($1, $2);
    `,
    [title, description],
  )

  if (!lastInsertId) {
    throw new Error('Something went wrong while creating the workout.')
  }

  const workoutId = lastInsertId

  const relationships = exercises
    .map((e) => {
      return `(${workoutId}, ${e.exercise_id}, ${e.position})`
    })
    .join(',\n')

  const { rowsAffected } = await db.execute(
    `
      INSERT INTO workout_exercises (workout_id, exercise_id, position) VALUES
      ${relationships};
    `,
  )

  if (rowsAffected === 0) {
    throw new Error(
      'Something went wrong while creating the workout-exercise relationships.',
    )
  }
}
