import { db } from '../db'

import { CheckInSchema } from '@/components/daily-check-in'
import { CompleteCheckInSchema } from '@/components/forms/complete-check-in-form'

export const upsertCheckIn = async ({
  date,
  weight,
  meal_count,
  session_id,
  id,
}: CheckInSchema & { id?: number }) => {
  const isoDate = date.toISOString()

  if (!id) {
    const { lastInsertId } = await db.execute(
      `
        INSERT INTO check_ins (date, weight, meal_count, session_id) VALUES
        ($1, $2, $3, $4);
      `,
      [isoDate, weight, meal_count, session_id],
    )

    if (!lastInsertId) {
      throw new Error('Something went wrong while creating the check-in.')
    }

    return
  }

  const { rowsAffected } = await db.execute(
    `
      UPDATE check_ins
      SET
        date = $1,
        weight = $2,
        meal_count = $3,
        session_id = $4
      WHERE id = $5;
    `,
    [isoDate, weight, meal_count, session_id, id],
  )

  if (rowsAffected !== 1) {
    throw new Error('Something went wrong while updating the check-in.')
  }

  return
}

export const completeCheckIn = async ({
  performed_at,
  weight,
  meal_count,
  workout_id,
  session_exercises,
}: CompleteCheckInSchema): Promise<{ session_id: number | null }> => {
  const isoDate = performed_at.toISOString()
  const noWorkout = workout_id === null

  let session_id: number | undefined = undefined

  if (!noWorkout) {
    const sessionResult = await db.execute(
      `INSERT INTO sessions (workout_id, performed_at) VALUES ($1, $2)`,
      [workout_id, isoDate],
    )

    session_id = sessionResult.lastInsertId

    if (!session_id) {
      throw new Error('Something went wrong')
    }

    for (const exercise of session_exercises) {
      await db.execute(
        `INSERT INTO session_exercises
          (session_id, exercise_id, position, weight, sets, reps, duration_minutes)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [
          session_id,
          exercise.exercise_id,
          exercise.position ?? null,
          exercise.weight ?? null,
          exercise.sets ?? null,
          exercise.reps ?? null,
          exercise.duration_minutes ?? null,
        ],
      )
    }
  }

  await db.execute(
    `INSERT INTO check_ins (date, weight, meal_count, session_id) VALUES ($1, $2, $3, $4)`,
    [isoDate, weight, meal_count, session_id],
  )

  return { session_id: session_id ?? null }
}
