import { z } from 'zod'
import { toast } from 'sonner'
import { useRouter } from '@tanstack/react-router'
import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import { CheckCircledIcon, GearIcon } from '@radix-ui/react-icons'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Large, Small } from '@/components/ui/typography'
import {
  InputGroup,
  InputGroupAddon,
  InputGroupText,
  InputGroupTextarea,
} from '@/components/ui/input-group'
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from '@/components/ui/field'

import { cn } from '@/lib/utils'

import Exercise from '@/models/exercise'
import { createWorkout } from '@/data/mutations/create-workout'
import { fetchExercisesOptions } from '@/data/queries/fetch-exercises'

const exerciseSchema = z.object({
  exercise_id: z
    .number({ error: `'exercise_id' should be a number.` })
    .positive({ error: `Invalid 'exercise_id'.` }),
  position: z
    .number({ error: `'position' should be a number.` })
    .nonnegative({ error: `'position' should not be negative.` }),
})
export type ExerciseSchema = z.infer<typeof exerciseSchema>

const createWorkoutSchema = z.object({
  title: z.string().min(3, 'Workout title should be more descriptive.'),
  description: z.string().max(100, { error: 'Max 100 characters.' }).optional(),
  exercises: z
    .array(exerciseSchema)
    .min(1, { error: 'Workout should have at least one exercise.' }),
})
export type CreateWorkoutSchema = z.infer<typeof createWorkoutSchema>

export function CreateWorkoutForm() {
  const { data: exercises, isPending } = useQuery(fetchExercisesOptions)

  const form = useForm<CreateWorkoutSchema>({
    resolver: zodResolver(createWorkoutSchema),
    defaultValues: {
      title: '',
      description: '',
      exercises: [],
    },
  })

  const router = useRouter()
  const queryClient = useQueryClient()

  const {
    mutate,
    isPending: isMutationPending,
    isSuccess,
  } = useMutation({
    mutationFn: createWorkout,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workouts'] })
      toast.success('Workout created successfully.')
      router.navigate({ to: '/' })
    },
    onError: (err) => {
      toast.error(JSON.stringify(err))
    },
  })

  function onSubmit(data: CreateWorkoutSchema) {
    mutate({
      title: data.title,
      description: data.description,
      exercises: data.exercises,
    })
  }

  const appendExercise = (field: any, exercise: Exercise) => {
    return [
      ...field.value,
      {
        exercise_id: exercise.id,
        position: field.value.length,
      },
    ]
  }

  const removeExercise = (field: any, exercise: Exercise) => {
    const exercisePosition = field.value.find(
      (entry: ExerciseSchema) => entry.exercise_id === exercise.id,
    ).position

    const removed: ExerciseSchema[] = field.value.filter(
      (entry: ExerciseSchema) => entry.exercise_id !== exercise.id,
    )

    return removed.map((entry: ExerciseSchema) => {
      if (entry.position > exercisePosition) {
        entry.position--
      }

      return entry
    })
  }

  return (
    <>
      <form id='create-workout-form' onSubmit={form.handleSubmit(onSubmit)}>
        <FieldGroup className='grid lg:grid-cols-2 px-3'>
          <div className='space-y-4'>
            <Controller
              name='title'
              control={form.control}
              render={({ field, fieldState }) => (
                <Field>
                  <FieldLabel>Workout name</FieldLabel>
                  <Input
                    {...field}
                    id='create-workout-form-title'
                    aria-invalid={fieldState.invalid}
                    placeholder='ex.: Push workout'
                    className='max-w-1/2'
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <Controller
              name='description'
              control={form.control}
              render={({ field, fieldState }) => (
                <Field className=''>
                  <FieldLabel>Description</FieldLabel>
                  <InputGroup>
                    <InputGroupTextarea
                      {...field}
                      id='create-workout-form-description'
                      placeholder='ex.: Push workout'
                      rows={2}
                      aria-invalid={fieldState.invalid}
                      className='min-h-12 resize-none'
                    />
                    <InputGroupAddon align='block-end'>
                      <InputGroupText className='tabular-nums'>
                        {field.value ? field.value.length : 0}/100 characters
                      </InputGroupText>
                    </InputGroupAddon>
                  </InputGroup>

                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
          </div>

          <div className='w-full'>
            {isPending ? (
              <GearIcon />
            ) : (
              <Controller
                name='exercises'
                control={form.control}
                render={({ field, fieldState }) => (
                  <FieldSet>
                    <FieldContent>
                      <FieldLegend variant='label'>Exercises</FieldLegend>
                      <FieldDescription>
                        Choose the exercises to be fulfilled in the workout.
                      </FieldDescription>
                    </FieldContent>

                    <FieldGroup data-slot='checkbox-group'>
                      {exercises!.map((exercise) => {
                        const selectedExercise = field.value.find(
                          (entry) => entry.exercise_id == exercise.id,
                        )

                        return (
                          <Field
                            key={exercise.id}
                            orientation='horizontal'
                            data-invalid={fieldState.invalid}
                            className={cn(
                              'rounded-xl odd:bg-input even:bg-card border-2 border-muted-foreground/20 px-4',
                              selectedExercise &&
                                'border-2 border-solid border-primary',
                            )}
                          >
                            <Checkbox
                              id={`create-workout-form-exercise-${exercise.id}`}
                              name={field.name}
                              aria-invalid={fieldState.invalid}
                              checked={field.value.some(
                                (entry) => entry.exercise_id == exercise.id,
                              )}
                              className='hidden'
                              onCheckedChange={(checked) => {
                                const newValue = checked
                                  ? appendExercise(field, exercise)
                                  : removeExercise(field, exercise)
                                field.onChange(newValue)
                              }}
                            />
                            <FieldLabel
                              className='flex items-center space-x-2 py-4'
                              htmlFor={`create-workout-form-exercise-${exercise.id}`}
                            >
                              <img
                                src={exercise.image}
                                className='w-24 h-24 object-cover rounded-full outline-2 border-2'
                              />
                              <div>
                                <Large>{exercise.name}</Large>
                                <Small>
                                  {selectedExercise &&
                                    `Position ${selectedExercise.position + 1}`}
                                </Small>
                              </div>
                              {selectedExercise && (
                                <CheckCircledIcon className='ml-auto text-green-600 w-6 h-6' />
                              )}
                            </FieldLabel>
                          </Field>
                        )
                      })}
                    </FieldGroup>
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </FieldSet>
                )}
              />
            )}
          </div>
        </FieldGroup>
      </form>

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
          form='create-workout-form'
          size='lg'
          disabled={isMutationPending || isSuccess}
        >
          Submit
        </Button>
      </Field>
    </>
  )
}
