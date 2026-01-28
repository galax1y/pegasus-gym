import { db } from '../db'

import { CheckInSchema } from '@/components/daily-check-in'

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
