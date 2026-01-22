import { z } from 'zod'
import { toast } from 'sonner'
import { useRouter } from '@tanstack/react-router'
import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import { CheckCircledIcon, GearIcon } from '@radix-ui/react-icons'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { useState } from 'react'

import { Calendar } from '../ui/calendar'
import { ExerciseSchema } from './create-workout-form'
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select'

import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Large, Small } from '@/components/ui/typography'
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
import { fetchWorkoutsOptions } from '@/data/queries/fetch-workouts'
import { fetchExercisesOptions } from '@/data/queries/fetch-exercises'
import { registerWorkoutSession } from '@/data/mutations/register-workout-session'

const sessionExerciseSchema = z.object({
  exercise_id: z
    .number({ error: `'exercise_id' should be a number.` })
    .positive({ error: `Invalid 'exercise_id'.` }),
  position: z
    .number({ error: `'position' should be a number.` })
    .nonnegative({ error: `'position' should not be negative.` })
    .optional(),
  weight: z
    .number({ error: `'weight' should be a number.` })
    .nonnegative({ error: `'weight' should not be negative.` })
    .optional(),
  sets: z
    .number({ error: `'sets' should be a number.` })
    .nonnegative({ error: `'sets' should not be negative.` })
    .optional(),
  reps: z
    .number({ error: `'reps' should be a number.` })
    .nonnegative({ error: `'reps' should not be negative.` })
    .optional(),
  duration_minutes: z
    .number({ error: `'duration_minutes' should be a number.` })
    .nonnegative({ error: `'duration_minutes' should not be negative.` })
    .optional(),
})

const registerWorkoutSessionSchema = z.object({
  workout_id: z.number().nonnegative({ error: 'Invalid workout id.' }),
  performed_at: z.date(),
  notes: z.string().optional(),
  session_exercises: z
    .array(sessionExerciseSchema)
    .min(1, { error: 'Session should have at least one exercise.' }),
})
export type RegisterWorkoutSessionSchema = z.infer<
  typeof registerWorkoutSessionSchema
>

export function RegisterSessionForm() {
  const { data: exercises, isPending: isExercisePending } = useQuery(
    fetchExercisesOptions,
  )
  const { data: workouts, isPending: isWorkoutPending } =
    useQuery(fetchWorkoutsOptions)

  const [selectedWorkout, setSelectedWorkout] = useState<number | undefined>(
    undefined,
  )

  const form = useForm<RegisterWorkoutSessionSchema>({
    resolver: zodResolver(registerWorkoutSessionSchema),
    defaultValues: {
      notes: '',
      performed_at: new Date(),
      session_exercises: [],
    },
  })

  const router = useRouter()
  const queryClient = useQueryClient()

  const {
    mutate,
    isPending: isMutationPending,
    isSuccess,
  } = useMutation({
    mutationFn: registerWorkoutSession,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sessions'] })
      toast.success('Session created successfully.')
      router.navigate({ to: '/' })
    },
    onError: (err) => {
      toast.error(JSON.stringify(err))
    },
  })

  function onSubmit(data: RegisterWorkoutSessionSchema) {
    mutate({
      workout_id: data.workout_id,
      performed_at: data.performed_at,
      notes: data.notes,
      session_exercises: data.session_exercises,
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
      <form id='register-session-form' onSubmit={form.handleSubmit(onSubmit)}>
        <FieldGroup className='px-3'>
          <div className='space-y-4'>
            <Controller
              name='workout_id'
              control={form.control}
              render={({ field, fieldState }) => (
                <Field orientation='vertical' data-invalid={fieldState.invalid}>
                  <FieldContent>
                    <FieldLabel htmlFor='register-session-form-workout_id'>
                      Workout
                    </FieldLabel>
                    <FieldDescription>
                      Select the workout you've performed and want to register.
                    </FieldDescription>
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </FieldContent>
                  <Select
                    name={field.name}
                    value={String(field.value)}
                    onValueChange={(value) => field.onChange(Number(value))}
                  >
                    <SelectTrigger id='register-session-form-workout_id'>
                      <SelectValue placeholder='Select' />
                    </SelectTrigger>
                    <SelectContent position='item-aligned'>
                      {workouts?.map((w) => (
                        <SelectItem key={w.id} value={String(w.id)}>
                          {w.title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <Controller
              name='performed_at'
              control={form.control}
              render={({ field, fieldState }) => (
                <Field className=''>
                  <FieldLabel>Description</FieldLabel>

                  <Popover>
                    <PopoverTrigger asChild></PopoverTrigger>

                    <PopoverContent
                      side='bottom'
                      className='w-auto p-0'
                      align='center'
                    >
                      <Calendar
                        mode='single'
                        selected={field.value}
                        onSelect={field.onChange}
                        disabled={(date) => date < new Date('2000-01-01')}
                        autoFocus
                      />
                    </PopoverContent>
                  </Popover>
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
          </div>

          <div className='w-full'>
            {isExercisePending ? (
              <GearIcon />
            ) : (
              <Controller
                name='session_exercises'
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
                              'rounded-sm odd:bg-input even:bg-card border-2 border-dashed p-2',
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
                              <img src={exercise.image} />
                              <div>
                                <Large>{exercise.name}</Large>
                                <Small>
                                  Position: {selectedExercise?.position}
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
          form='register-session-form'
          size='lg'
          disabled={isMutationPending || isSuccess}
        >
          Submit
        </Button>
      </Field>
    </>
  )
}
