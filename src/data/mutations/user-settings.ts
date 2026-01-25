import { db } from '../db'

import { UserSettingsSchema } from '@/components/forms/settings-form'

export const upsertSettings = async ({
  goal_weight,
  goal_daily_meals,
  goal_weekly_workouts,
  id,
}: UserSettingsSchema & { id?: number }) => {
  if (!id) {
    const { lastInsertId } = await db.execute(
      `
        INSERT INTO user_settings (goal_weight, goal_daily_meals, goal_weekly_workouts) VALUES
        ($1, $2, $3);
      `,
      [goal_weight, goal_daily_meals, goal_weekly_workouts],
    )

    if (!lastInsertId) {
      throw new Error('Something went wrong while creating the user settings.')
    }

    return
  }

  console.log('Update', id, goal_weight, goal_daily_meals, goal_weekly_workouts)

  const { rowsAffected } = await db.execute(
    `
      UPDATE user_settings
      SET
        goal_weight = $1,
        goal_daily_meals = $2,
        goal_weekly_workouts = $3
      WHERE id = $4;
    `,
    [goal_weight, goal_daily_meals, goal_weekly_workouts, id],
  )

  if (rowsAffected !== 1) {
    throw new Error('Something went wrong while updating the user settings.')
  }

  return
}
