import { db } from '../db'

import { CreateExerciseSchema } from '@/components/forms/create-exercise-form'

const ACCEPTED_IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp']

export const createExercise = async ({ name, image }: CreateExerciseSchema) => {
  const image_type = image[0].type

  if (!ACCEPTED_IMAGE_TYPES.includes(image_type)) {
    throw new Error(`Image type ${image_type} is not supported.`)
  }

  const imageAsBase64 = await fileToBase64(image[0])

  const { rowsAffected } = await db.execute(
    `
      INSERT INTO exercises (name, image, image_type) VALUES
      ($1, $2, $3);
    `,
    [name, imageAsBase64, image_type],
  )

  if (rowsAffected === 0) {
    throw new Error('Something went wrong while creating the exercise.')
  }
}

function fileToBase64(file: File): Promise<string> {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader()

    reader.onload = () => {
      resolve(reader.result as string)
    }

    reader.onerror = () => {
      reject(reader.error)
    }

    reader.readAsDataURL(file)
  })
}
