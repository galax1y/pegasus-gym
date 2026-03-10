import { z } from 'zod'
import { toast } from 'sonner'
import { format } from 'date-fns'
import { useRouter } from '@tanstack/react-router'
import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import { Check, Dumbbell, Flame, Loader } from 'lucide-react'
import { CalendarIcon, ClipboardIcon, Cross1Icon } from '@radix-ui/react-icons'
import { useMutation, useQueries, useQueryClient } from '@tanstack/react-query'

import { useState } from 'react'

import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { H4 } from '@/components/ui/typography'
import { Calendar } from '@/components/ui/calendar'
import { Checkbox } from '@/components/ui/checkbox'
import { Field, FieldError, FieldGroup } from '@/components/ui/field'
import {
  Select,
  SelectItem,
  SelectValue,
  SelectTrigger,
  SelectContent,
} from '@/components/ui/select'
import {
  Card,
  CardTitle,
  CardHeader,
  CardFooter,
  CardContent,
  CardDescription,
} from '@/components/ui/card'

import { cn } from '@/lib/utils'

import { fetchExercisesOptions } from '@/data/queries/fetch-exercises'
import { registerWorkoutSession } from '@/data/mutations/complete-check-in'
import { fetchWorkoutsWithExercisesOptions } from '@/data/queries/fetch-workouts-with-exercises'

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
  workout_id: z
    .number()
    .nonnegative({ error: 'Invalid workout id.' })
    .nullable(),
  performed_at: z.date({ error: 'Please select a valid date.' }),
  notes: z.string().optional(),
  session_exercises: z
    .array(sessionExerciseSchema)
    .min(1, { error: 'Session should have at least one exercise.' }),
})
export type RegisterWorkoutSessionSchema = z.infer<
  typeof registerWorkoutSessionSchema
>

export function RegisterSessionForm() {
  const [
    { data: workoutsWithExercises, isPending: isWorkoutsPending },
    { data: exercises, isPending: isExercisesPending },
  ] = useQueries({
    queries: [fetchWorkoutsWithExercisesOptions, fetchExercisesOptions],
  })

  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date())
  const [selectedWorkoutId, setSelectedWorkoutId] = useState<
    number | undefined
  >(undefined)

  const selectedWorkout = workoutsWithExercises?.find(
    (w) => w.id === selectedWorkoutId,
  )

  const selectedWorkoutExercises =
    exercises?.filter((e) => selectedWorkout?.exercise_ids.includes(e.id)) ?? []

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
      queryClient.invalidateQueries({
        queryKey: ['sessions', 'kpis', 'kpi-interval'],
      })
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

  const [completedExercises, setCompletedExercises] = useState<Set<number>>(
    new Set(),
  )

  const completionPercentage = selectedWorkout
    ? Math.round(
        (completedExercises.size / selectedWorkout.exercise_ids.length) * 100,
      )
    : 0

  const handleExerciseToggle = (exerciseId: number, checked: boolean) => {
    setCompletedExercises((prev) => {
      const next = new Set(prev)
      if (checked) {
        next.add(exerciseId)
      } else {
        next.delete(exerciseId)
      }

      const result = Array.from(next).map((exercise_id) => ({ exercise_id }))

      form.setValue('session_exercises', result)
      return next
    })
  }

  if (isWorkoutsPending || isExercisesPending) {
    return <Loader className='animate-spin' />
  }

  return (
    <Card className='border-none shadow-none'>
      <form id='register-session-form' onSubmit={form.handleSubmit(onSubmit)}>
        <FieldGroup className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 p-4'>
          <Controller
            name='workout_id'
            control={form.control}
            render={({ field, fieldState }) => (
              <Card className='border-border'>
                <CardHeader className='pb-4'>
                  <div className='flex items-center gap-3'>
                    <div className='flex items-center justify-center w-8 h-8 rounded-full bg-primary text-primary-foreground text-sm font-bold'>
                      1
                    </div>
                    <div>
                      <CardTitle className='text-xl'>
                        Select your workout
                      </CardTitle>
                      <CardDescription>
                        Choose one of your workout routines
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <Select
                    name={field.name}
                    value={String(field.value)}
                    onValueChange={(value) => {
                      setSelectedWorkoutId(Number(value))
                      field.onChange(Number(value))
                    }}
                  >
                    <SelectTrigger className='w-full h-12 bg-input border-border'>
                      <SelectValue placeholder='Choose a workout' />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={String(-1)}>
                        <div className='flex items-center gap-2'>
                          <Cross1Icon className='w-4 h-4' />
                          <span>No workout</span>
                        </div>
                      </SelectItem>
                      {workoutsWithExercises &&
                        workoutsWithExercises.map((workout) => (
                          <SelectItem
                            key={workout.id}
                            value={String(workout.id)}
                          >
                            <div className='flex items-center gap-2'>
                              <Dumbbell className='w-4 h-4' />
                              <span>{workout.title}</span>
                            </div>
                          </SelectItem>
                        ))}
                    </SelectContent>
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Select>

                  {selectedWorkout && (
                    <div className='mt-4 p-4 rounded-lg bg-muted/50 border border-border'>
                      <H4>{selectedWorkout.title}</H4>
                      <div className='flex items-center gap-4 mt-2'>
                        <div className='flex items-center gap-1.5 text-sm'>
                          <ClipboardIcon className='w-4 h-4 text-primary' />
                          <span className='text-foreground'>
                            {selectedWorkout.description}
                          </span>
                        </div>
                        <div className='flex items-center gap-1.5 text-sm'>
                          <Flame className='w-4 h-4 text-primary' />
                          <span className='text-foreground'>
                            {selectedWorkout.exercise_ids.length} exercises
                          </span>
                        </div>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          />
          {selectedWorkout && (
            <Controller
              name='performed_at'
              control={form.control}
              render={({ field, fieldState }) => (
                <Card className='border-border'>
                  <CardHeader className='pb-4'>
                    <div className='flex items-center gap-3'>
                      <div className='flex items-center justify-center w-8 h-8 rounded-full bg-primary text-primary-foreground text-sm font-bold'>
                        2
                      </div>
                      <div>
                        <CardTitle className='text-xl'>
                          Select workout date
                        </CardTitle>
                        <CardDescription>
                          When did you perform this workout?
                        </CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className='flex flex-col items-center'>
                      <Calendar
                        mode='single'
                        selected={field.value}
                        onSelect={(value) => {
                          field.onChange(value)
                          setSelectedDate(value)
                        }}
                        disabled={(date) => date > new Date()}
                        className='rounded-lg border border-accent [--cell-size:--spacing(12)]'
                      />
                      {selectedDate && (
                        <div className='mt-4 flex items-center gap-2 text-sm text-muted-foreground'>
                          <CalendarIcon className='w-4 h-4 text-primary' />
                          <span>
                            Selected:{' '}
                            <span className='text-foreground font-medium'>
                              {format(selectedDate, 'PPP')}
                            </span>
                          </span>
                        </div>
                      )}
                    </div>
                  </CardContent>
                  <CardFooter>
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </CardFooter>
                </Card>
              )}
            />
          )}

          {selectedWorkout && selectedDate && (
            <Card className='border-border'>
              <CardHeader className='pb-4'>
                <div className='flex items-center justify-between'>
                  <div className='flex items-center justify-center w-full gap-3'>
                    <div className='flex items-center justify-center w-8 h-8 rounded-full bg-primary text-primary-foreground text-sm font-bold'>
                      3
                    </div>
                    <div>
                      <CardTitle className='text-xl'>
                        Confirm completed exercises
                      </CardTitle>
                      <CardDescription>
                        Check off the exercises as you complete them
                      </CardDescription>
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent className='space-y-3'>
                {/* Progress Bar */}
                <div className='mb-6'>
                  <div className='flex justify-between text-sm mb-2'>
                    <span className='text-muted-foreground'>Progress</span>
                    <span className='text-primary font-medium'>
                      {completionPercentage}%
                    </span>
                  </div>
                  <div className='h-2 bg-muted rounded-full overflow-hidden'>
                    <div
                      className='h-full bg-primary transition-all duration-300 ease-out'
                      style={{ width: `${completionPercentage}%` }}
                    />
                  </div>
                </div>

                {/* Exercise List */}
                <div className='space-y-2'>
                  {selectedWorkout &&
                    selectedWorkoutExercises.map((exercise) => {
                      const isCompleted = completedExercises.has(exercise.id)

                      return (
                        <div
                          key={exercise.id}
                          className={cn(
                            'flex items-center gap-4 p-4 rounded-lg border cursor-pointer transition-all',
                            isCompleted
                              ? 'bg-primary/10 border-primary/50'
                              : 'bg-muted/30 border-border hover:border-muted-foreground/30',
                          )}
                        >
                          <Checkbox
                            id={String(exercise.id)}
                            checked={isCompleted}
                            onCheckedChange={(checked) => {
                              handleExerciseToggle(
                                exercise.id,
                                checked === true,
                              )
                            }}
                            className='h-5 w-5'
                          />
                          <div className='flex-1 min-w-0'>
                            <Label
                              htmlFor={String(exercise.id)}
                              className={cn(
                                'text-base font-medium cursor-pointer',
                                isCompleted &&
                                  'line-through text-muted-foreground',
                              )}
                            >
                              {exercise.name}
                            </Label>
                          </div>
                          {isCompleted && (
                            <div className='flex items-center justify-center w-6 h-6 rounded-full bg-primary'>
                              <Check className='w-4 h-4 text-primary-foreground' />
                            </div>
                          )}
                        </div>
                      )
                    })}
                </div>
                <CardFooter>
                  {form.getFieldState('session_exercises').invalid && (
                    <FieldError
                      errors={[form.getFieldState('session_exercises').error]}
                    />
                  )}
                </CardFooter>
              </CardContent>
            </Card>
          )}
        </FieldGroup>
      </form>

      <Field className='flex justify-end px-6' orientation='horizontal'>
        <Button
          type='submit'
          form='register-session-form'
          size='lg'
          className='w-full'
          disabled={
            !selectedWorkout ||
            !selectedDate ||
            completedExercises.size === 0 ||
            isMutationPending ||
            isSuccess
          }
        >
          Submit session
        </Button>
      </Field>
    </Card>
  )
}
