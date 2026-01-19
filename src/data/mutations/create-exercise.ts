import { db } from '../db'

import { CreateExerciseSchema } from '@/components/forms/create-exercise-form'

export const createExercise = async ({ name, image }: CreateExerciseSchema) => {
  // TODO
  const buffer = await image[0].arrayBuffer()
  const bytes = new Uint8Array(buffer)

  const { rowsAffected } = await db.execute(
    `
      INSERT INTO exercises (name, image) VALUES
      ($1, $2);
    `,
    [name, bytes],
  )

  if (rowsAffected === 0) {
    throw new Error('Something went wrong while creating the exercise.')
  }
}
