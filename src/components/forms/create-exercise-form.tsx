import { z } from 'zod'
import { toast } from 'sonner'
import { useRouter } from '@tanstack/react-router'
import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import { useMutation, useQueryClient } from '@tanstack/react-query'

import { Input } from '../ui/input'
import { FileInput } from '../ui/file-input'

import { Button } from '@/components/ui/button'
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@/components/ui/field'

import { createExercise } from '@/data/mutations/create-exercise'

const createExerciseSchema = z.object({
  name: z
    .string()
    .min(3, { error: 'Exercise name should be more descriptive.' }),
  image: z
    .array(z.instanceof(File), { error: 'At least one image is required.' })
    .refine((files) => files.length > 0, 'At least one image is required.'),
})
export type CreateExerciseSchema = z.infer<typeof createExerciseSchema>

export function CreateExerciseForm() {
  const form = useForm<CreateExerciseSchema>({
    resolver: zodResolver(createExerciseSchema),
    defaultValues: {
      name: '',
      image: undefined,
    },
  })

  function onSubmit(data: CreateExerciseSchema) {
    mutate({
      name: data.name,
      image: data.image,
    })
  }

  const queryClient = useQueryClient()
  const router = useRouter()

  const {
    mutate,
    isPending: isMutationPending,
    isSuccess,
  } = useMutation({
    mutationFn: createExercise,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['exercises'] })
      toast.success('Exercise created successfully.')
      router.navigate({ to: '/' })
    },
    onError: (err) => {
      toast.error(JSON.stringify(err))
    },
  })

  return (
    <>
      <form id='create-exercise-form' onSubmit={form.handleSubmit(onSubmit)}>
        <FieldGroup>
          <Controller
            name='name'
            control={form.control}
            render={({ field, fieldState }) => (
              <Field>
                <FieldLabel>Exercise name</FieldLabel>
                <Input
                  {...field}
                  id='create-exercise-form-name'
                  aria-invalid={fieldState.invalid}
                  placeholder='ex.: Bench press'
                  className='max-w-1/2'
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />
          <Controller
            name='image'
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor='exercise-image'>Image</FieldLabel>
                <FileInput
                  {...field}
                  multiple={false}
                  accept='image/png,image/jpeg/,image/webp'
                  showPreview
                  previewSize='sm'
                  maxSize={5 * 1024 * 1024} // 5 MB
                  variant='default'
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />
        </FieldGroup>

        <Field className='flex justify-end mt-6' orientation='horizontal'>
          <Button
            variant='outline'
            size='lg'
            onClick={() => form.reset()}
            disabled={isMutationPending || isSuccess}
          >
            Reset
          </Button>
          <Button
            type='submit'
            form='create-exercise-form'
            size='lg'
            disabled={isMutationPending || isSuccess}
          >
            Submit
          </Button>
        </Field>
      </form>
    </>
  )
}
