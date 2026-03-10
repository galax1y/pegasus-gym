import { db } from '../db'

import { RegisterWorkoutSessionSchema } from '@/components/forms/register-session-form'

export const registerWorkoutSession = async ({
  workout_id,
  performed_at,
  notes,
  session_exercises,
}: RegisterWorkoutSessionSchema) => {
  const { lastInsertId } = await db.execute(
    `
      INSERT INTO sessions (workout_id, performed_at, notes)
      VALUES ($1, $2, $3);
    `,
    [workout_id, performed_at.toISOString(), notes],
  )

  await db.execute(
    `
      INSERT INTO check_ins ()
      VALUES ($1, $2, $3)
    `,
    [performed_at.toISOString()],
  )

  if (!lastInsertId) {
    throw new Error('Something went wrong while creating the session.')
  }

  const sessionId = lastInsertId

  const relationships = session_exercises
    .map((e) => {
      return `(${sessionId}, ${e.exercise_id}, ${e.position ?? 'NULL'}, ${e.weight ?? 'NULL'}, ${e.sets ?? 'NULL'}, ${e.reps ?? 'NULL'}, ${e.duration_minutes ?? 'NULL'})`
    })
    .join(',\n')

  const { rowsAffected } = await db.execute(
    `
      INSERT INTO session_exercises (session_id, exercise_id, position, weight, sets, reps, duration_minutes) VALUES
      ${relationships};
    `,
  )

  if (rowsAffected === 0) {
    throw new Error(
      'Something went wrong while creating the session-exercise relationships.',
    )
  }
}
