import z from 'zod'
import { toast } from 'sonner'
import { Cross1Icon } from '@radix-ui/react-icons'
import { useRouter } from '@tanstack/react-router'
import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import { useMutation, useQueries, useQueryClient } from '@tanstack/react-query'
import {
  ArrowLeft,
  CalendarCheck2,
  CalendarDays,
  Check,
  Dumbbell,
  Loader,
  Minus,
  Plus,
  Scale,
  Utensils,
  ChevronRight,
  Timer,
  BarChart2,
} from 'lucide-react'

import { useState, useCallback, useMemo, useRef } from 'react'

import { Input } from '../ui/input'
import { Label } from '../ui/label'
import { Button } from '../ui/button'
import { H2, P } from '../ui/typography'
import { Calendar } from '../ui/calendar'
import { Checkbox } from '../ui/checkbox'
import { FieldError, FieldGroup } from '../ui/field'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '../ui/card'

import { cn } from '@/lib/utils'

import { completeCheckIn } from '@/data/mutations/check-in'
import { fetchCheckInsOptions } from '@/data/queries/fetch-check-ins'
import { fetchExercisesOptions } from '@/data/queries/fetch-exercises'
import { fetchWorkoutsWithExercisesOptions } from '@/data/queries/fetch-workouts-with-exercises'

// ─── Schemas ────────────────────────────────────────────────────────────────

const sessionExercisesSchema = z.object({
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

// session_exercises is optional — not required when no workout is selected
const completeCheckInSchema = z.object({
  performed_at: z.date({ error: 'Please select a valid date.' }),
  workout_id: z.number().nullable(),
  session_exercises: z.array(sessionExercisesSchema),
  weight: z
    .number({ error: 'Field should be a number.' })
    .nonnegative({ error: 'Field should be a positive number.' }),
  meal_count: z
    .number({ error: 'Field should be a number.' })
    .nonnegative({ error: 'Field should be a positive number.' }),
})
export type CompleteCheckInSchema = z.infer<typeof completeCheckInSchema>

// ─── Types ───────────────────────────────────────────────────────────────────

type ExerciseDetail = {
  sets?: number
  reps?: number
  weight?: number
  duration_minutes?: number
}

type FormSteps = 'date' | 'check-in' | 'workout' | 'confirm'

const STEPS: { key: FormSteps; label: string }[] = [
  { key: 'date', label: 'Date' },
  { key: 'check-in', label: 'Check-in' },
  { key: 'workout', label: 'Workout' },
  { key: 'confirm', label: 'Confirm' },
]

const stepIndex = (s: FormSteps) => STEPS.findIndex((x) => x.key === s)

// ─── Component ───────────────────────────────────────────────────────────────

export const CompleteCheckInForm = () => {
  const router = useRouter()
  const queryClient = useQueryClient()

  const [
    { data: checkInToday, isPending: isCheckInPending },
    { data: workoutsWithExercises, isPending: isWorkoutExercisesPending },
    { data: exercises, isPending: isExercisesPending },
  ] = useQueries({
    queries: [
      fetchCheckInsOptions({ date: new Date() }),
      fetchWorkoutsWithExercisesOptions,
      fetchExercisesOptions,
    ],
  })

  const { mutateAsync, isPending: isSubmitting } = useMutation({
    mutationFn: completeCheckIn,
  })

  const form = useForm<CompleteCheckInSchema>({
    resolver: zodResolver(completeCheckInSchema),
    defaultValues: {
      session_exercises: [],
      meal_count: 0,
      weight: 0,
      workout_id: null,
      performed_at: new Date(),
    },
    reValidateMode: 'onBlur',
  })

  const [step, setCurrentStep] = useState<FormSteps>('date')
  const [completedExercises, setCompletedExercises] = useState<Set<number>>(
    new Set(),
  )
  const [exerciseDetails, setExerciseDetails] = useState<
    Record<number, ExerciseDetail>
  >({})
  function resetFormState() {
    form.reset()
    setCurrentStep('date')
    setCompletedExercises(new Set())
    setExerciseDetails({})
  }

  function onSubmit(data: CompleteCheckInSchema) {
    const noWorkout = data.workout_id === null || data.workout_id === -1
    const payload = {
      meal_count: data.meal_count,
      weight: data.weight,
      workout_id: noWorkout ? null : data.workout_id,
      performed_at: data.performed_at,
      session_exercises: noWorkout ? [] : data.session_exercises,
    }

    toast.promise(mutateAsync(payload), {
      loading: 'Saving check-in...',
      success: (result) => {
        console.debug('[check-in] mutation result:', result)
        queryClient.invalidateQueries({
          queryKey: ['sessions', 'kpis', 'kpi-interval'],
        })
        resetFormState()
        return 'Check-in saved successfully.'
      },
      error: (err) => {
        console.debug('[check-in] mutation error:', err)
        return `Error: ${JSON.stringify(err)}`
      },
      description: () => {
        console.debug('[check-in] payload:', payload)
        return undefined
      },
    })
  }

  // Refs that always hold the latest state values without being listed as
  // useCallback dependencies — this is the standard pattern to give stable
  // callbacks access to current state without recreating them on every render.
  const completedExercisesRef = useRef(completedExercises)
  const exerciseDetailsRef = useRef(exerciseDetails)
  completedExercisesRef.current = completedExercises
  exerciseDetailsRef.current = exerciseDetails

  const workoutId = form.watch('workout_id')
  const noWorkoutSelected = workoutId === null || workoutId === -1
  const performedAt = form.watch('performed_at')
  const formattedDate = performedAt
    ? performedAt.toLocaleDateString(undefined, {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
      })
    : null

  const selectedWorkout = useMemo(
    () => workoutsWithExercises?.find((w) => w.id === workoutId) ?? null,
    [workoutsWithExercises, workoutId],
  )

  const workoutExercises = useMemo(() => {
    if (!selectedWorkout || !exercises) return []
    return selectedWorkout.exercise_ids
      .map((id) => exercises.find((e) => e.id === id))
      .filter((e): e is NonNullable<typeof e> => e !== undefined)
  }, [selectedWorkout, exercises])

  const completionPercentage = useMemo(() => {
    if (!workoutExercises.length) return 0
    return Math.round((completedExercises.size / workoutExercises.length) * 100)
  }, [completedExercises, workoutExercises])

  const buildSessionExercises = (
    completed: Set<number>,
    details: Record<number, ExerciseDetail>,
  ) =>
    Array.from(completed).map((id, idx) => ({
      exercise_id: id,
      position: idx,
      ...details[id],
    }))

  // Stable callbacks: deps array is empty because current state is always
  // read from refs, not from the closure. No recreation = no cascading renders.
  const handleExerciseToggle = useCallback(
    (exerciseId: number, checked: boolean) => {
      const nextCompleted = new Set(completedExercisesRef.current)
      checked ? nextCompleted.add(exerciseId) : nextCompleted.delete(exerciseId)

      setCompletedExercises(nextCompleted)
      form.setValue(
        'session_exercises',
        buildSessionExercises(nextCompleted, exerciseDetailsRef.current),
        { shouldValidate: true },
      )
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  )

  const handleDetailChange = useCallback(
    (exerciseId: number, field: keyof ExerciseDetail, value: number) => {
      const nextDetails = {
        ...exerciseDetailsRef.current,
        [exerciseId]: {
          ...exerciseDetailsRef.current[exerciseId],
          [field]: value,
        },
      }

      setExerciseDetails(nextDetails)
      if (completedExercisesRef.current.has(exerciseId)) {
        form.setValue(
          'session_exercises',
          buildSessionExercises(completedExercisesRef.current, nextDetails),
          { shouldValidate: true },
        )
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  )

  const handleShortcut = useCallback((sets: number, reps: number) => {
    const completed = completedExercisesRef.current
    if (completed.size === 0) return

    const nextDetails = { ...exerciseDetailsRef.current }
    for (const id of completed) {
      nextDetails[id] = { ...nextDetails[id], sets, reps }
    }

    setExerciseDetails(nextDetails)
    form.setValue(
      'session_exercises',
      buildSessionExercises(completed, nextDetails),
      { shouldValidate: true },
    )
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const resetWorkoutState = () => {
    setCompletedExercises(new Set())
    setExerciseDetails({})
    form.setValue('session_exercises', [])
  }

  const stepBack = () => {
    if (step === 'confirm') setCurrentStep('workout')
    else if (step === 'workout') setCurrentStep('check-in')
    else if (step === 'check-in') setCurrentStep('date')
  }

  if (isCheckInPending || isWorkoutExercisesPending || isExercisesPending) {
    return (
      <div className='flex items-center justify-center min-h-[400px]'>
        <Loader className='animate-spin w-6 h-6 text-muted-foreground' />
      </div>
    )
  }

  const currentStepIdx = stepIndex(step)

  const handleKeyDown = (e: any) => {
    if (e.key === 'Enter') {
      e.preventDefault()
    }
  }

  return (
    <div className='w-full max-w-2xl mx-auto px-4 py-6 space-y-6'>
      {/* ── Already checked in banner ── */}
      {checkInToday && (
        <div className='relative overflow-hidden rounded-2xl border border-primary/20 bg-primary/5 px-5 py-4'>
          {/* Decorative background circle */}
          <div className='pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-primary/10' />
          <div className='pointer-events-none absolute -right-2 -top-2 h-12 w-12 rounded-full bg-primary/15' />

          <div className='flex items-start gap-3'>
            <div className='flex items-center justify-center w-9 h-9 rounded-xl bg-primary/15 text-primary shrink-0 mt-0.5'>
              <CalendarCheck2 className='w-5 h-5' />
            </div>
            <div className='flex-1 min-w-0 space-y-2.5'>
              <div>
                <p className='text-sm font-semibold text-foreground'>
                  Already checked in today
                </p>
                <p className='text-xs text-muted-foreground'>
                  You can still fill in a new one — it will be saved separately.
                </p>
              </div>
              <div className='flex flex-wrap gap-2'>
                <span className='inline-flex items-center gap-1.5 rounded-lg bg-background border border-border px-2.5 py-1 text-xs font-medium text-foreground'>
                  <Scale className='w-3 h-3 text-muted-foreground' />
                  {checkInToday.weight} kg
                </span>
                <span className='inline-flex items-center gap-1.5 rounded-lg bg-background border border-border px-2.5 py-1 text-xs font-medium text-foreground'>
                  <Utensils className='w-3 h-3 text-muted-foreground' />
                  {checkInToday.meal_count} meals
                </span>
                {checkInToday.session_id && (
                  <span className='inline-flex items-center gap-1.5 rounded-lg bg-background border border-border px-2.5 py-1 text-xs font-medium text-foreground'>
                    <Dumbbell className='w-3 h-3 text-muted-foreground' />
                    Session #{checkInToday.session_id}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Step progress indicator ── */}
      <div className='flex items-center'>
        {STEPS.map((s, i) => {
          const isActive = s.key === step
          const isDone = currentStepIdx > i
          return (
            <div
              key={s.key}
              className='flex items-center flex-1 last:flex-none'
            >
              <div className='flex flex-col items-center gap-1.5'>
                <div
                  className={cn(
                    'w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all',
                    isDone
                      ? 'bg-primary text-primary-foreground'
                      : isActive
                        ? 'bg-primary text-primary-foreground ring-4 ring-primary/20'
                        : 'bg-muted text-muted-foreground',
                  )}
                >
                  {isDone ? <Check className='w-3.5 h-3.5' /> : i + 1}
                </div>
                <span
                  className={cn(
                    'text-xs font-medium whitespace-nowrap',
                    isActive ? 'text-foreground' : 'text-muted-foreground',
                  )}
                >
                  {s.label}
                </span>
              </div>
              {i < STEPS.length - 1 && (
                <div
                  className={cn(
                    'flex-1 h-px mx-2 mb-5 transition-colors',
                    isDone ? 'bg-primary' : 'bg-border',
                  )}
                />
              )}
            </div>
          )
        })}
      </div>

      {/* ── Form ── */}
      <form
        id='complete-check-in'
        onSubmit={form.handleSubmit(onSubmit)}
        onKeyDown={handleKeyDown}
      >
        <FieldGroup>
          {/* ── STEP 1: DATE ─────────────────────────────────────────── */}
          {step === 'date' && (
            <Controller
              name='performed_at'
              control={form.control}
              render={({ field, fieldState }) => (
                <Card className='border-border shadow-sm'>
                  <CardHeader>
                    <CardTitle className='text-lg'>
                      When did you work out?
                    </CardTitle>
                    <CardDescription>
                      Pick the date for this check-in.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className='flex justify-center pb-2'>
                    <Calendar
                      mode='single'
                      selected={field.value}
                      onSelect={(value) => field.onChange(value)}
                      disabled={(date) => date > new Date()}
                      className='rounded-xl border border-accent [--cell-size:--spacing(12)]'
                    />
                  </CardContent>
                  <CardFooter className='flex flex-col items-stretch gap-2 pt-4'>
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                    <Button
                      type='button'
                      className='w-full h-11 font-semibold'
                      onClick={() => setCurrentStep('check-in')}
                    >
                      Continue <ChevronRight className='w-4 h-4 ml-1.5' />
                    </Button>
                  </CardFooter>
                </Card>
              )}
            />
          )}

          {/* ── STEP 2: CHECK-IN ─────────────────────────────────────── */}
          {step === 'check-in' && (
            <Card className='border-border shadow-sm'>
              <CardHeader>
                <div className='flex items-start justify-between gap-2'>
                  <div>
                    <CardTitle className='text-lg'>Body stats</CardTitle>
                    <CardDescription>
                      Log your weight and meals for today.
                    </CardDescription>
                  </div>
                  {formattedDate && (
                    <span className='inline-flex items-center gap-1 text-xs text-muted-foreground mt-0.5 shrink-0'>
                      <CalendarDays className='w-3 h-3' />
                      {formattedDate}
                    </span>
                  )}
                </div>
              </CardHeader>
              <CardContent className='space-y-6'>
                {/* Weight */}
                <Controller
                  name='weight'
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <div className='space-y-2'>
                      <Label className='text-sm font-medium flex items-center gap-2'>
                        <Scale className='w-4 h-4 text-muted-foreground' />
                        Body weight
                      </Label>
                      <div className='relative'>
                        <Input
                          type='number'
                          step='0.1'
                          placeholder='0.0'
                          {...field}
                          value={field.value || ''}
                          onChange={(e) =>
                            field.onChange(
                              e.target.value ? Number(e.target.value) : 0,
                            )
                          }
                          className='h-12 pr-12 bg-card border-border text-base'
                        />
                        <span className='absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground text-sm font-medium'>
                          kg
                        </span>
                      </div>
                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </div>
                  )}
                />

                {/* Meals */}
                <Controller
                  name='meal_count'
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <div className='space-y-2'>
                      <Label className='text-sm font-medium flex items-center gap-2'>
                        <Utensils className='w-4 h-4 text-muted-foreground' />
                        Meals today
                      </Label>
                      <div className='flex items-center gap-4 h-12 px-4 rounded-lg bg-card border border-border'>
                        <Button
                          type='button'
                          variant='outline'
                          size='icon'
                          onClick={() =>
                            field.onChange(Math.max(0, field.value - 1))
                          }
                          disabled={field.value === 0}
                          className='h-8 w-8 rounded-full shrink-0'
                        >
                          <Minus className='h-3.5 w-3.5' />
                        </Button>
                        <span className='flex-1 text-center text-xl font-semibold tabular-nums'>
                          {field.value}
                        </span>
                        <Button
                          type='button'
                          variant='outline'
                          size='icon'
                          onClick={() => field.onChange(field.value + 1)}
                          className='h-8 w-8 rounded-full shrink-0'
                        >
                          <Plus className='h-3.5 w-3.5' />
                        </Button>
                      </div>
                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </div>
                  )}
                />
              </CardContent>
              <CardFooter className='pt-4'>
                <div className='flex items-center gap-2 w-full'>
                  <Button
                    type='button'
                    variant='outline'
                    size='icon'
                    className='h-11 w-11 shrink-0'
                    onClick={stepBack}
                  >
                    <ArrowLeft className='w-4 h-4' />
                  </Button>
                  <Button
                    type='button'
                    className='flex-1 h-11 font-semibold'
                    onClick={() => setCurrentStep('workout')}
                  >
                    Continue <ChevronRight className='w-4 h-4 ml-1.5' />
                  </Button>
                </div>
              </CardFooter>
            </Card>
          )}

          {/* ── STEP 3: WORKOUT ──────────────────────────────────────── */}
          {step === 'workout' && (
            <Controller
              name='workout_id'
              control={form.control}
              render={({ field, fieldState }) => (
                <Card className='border-border shadow-sm'>
                  <CardHeader>
                    <div className='flex items-start justify-between gap-2'>
                      <div>
                        <CardTitle className='text-lg'>
                          Select workout
                        </CardTitle>
                        <CardDescription>
                          Choose a routine, or skip if you trained freestyle.
                        </CardDescription>
                      </div>
                      {formattedDate && (
                        <span className='inline-flex items-center gap-1 text-xs text-muted-foreground mt-0.5 shrink-0'>
                          <CalendarDays className='w-3 h-3' />
                          {formattedDate}
                        </span>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent className='space-y-2'>
                    {/* No workout option */}
                    <button
                      type='button'
                      onClick={() => {
                        field.onChange(null)
                        resetWorkoutState()
                      }}
                      className={cn(
                        'w-full flex items-center gap-3 px-4 py-3.5 rounded-xl border text-left transition-all',
                        field.value === null || field.value === -1
                          ? 'border-primary bg-primary/5 text-foreground'
                          : 'border-border bg-muted/30 text-muted-foreground hover:border-muted-foreground/40',
                      )}
                    >
                      <div className='flex items-center justify-center w-8 h-8 rounded-lg bg-muted shrink-0'>
                        <Cross1Icon className='w-4 h-4' />
                      </div>
                      <div>
                        <p className='text-sm font-medium leading-none'>
                          No workout
                        </p>
                        <p className='text-xs text-muted-foreground mt-1'>
                          Just log weight and meals
                        </p>
                      </div>
                      {(field.value === null || field.value === -1) && (
                        <Check className='w-4 h-4 ml-auto text-primary shrink-0' />
                      )}
                    </button>

                    {/* Workout options */}
                    {workoutsWithExercises?.map((workout) => (
                      <button
                        key={workout.id}
                        type='button'
                        onClick={() => {
                          field.onChange(workout.id)
                          resetWorkoutState()
                        }}
                        className={cn(
                          'w-full flex items-center gap-3 px-4 py-3.5 rounded-xl border text-left transition-all',
                          field.value === workout.id
                            ? 'border-primary bg-primary/5 text-foreground'
                            : 'border-border bg-muted/30 text-muted-foreground hover:border-muted-foreground/40',
                        )}
                      >
                        <div className='flex items-center justify-center w-8 h-8 rounded-lg bg-muted shrink-0'>
                          <Dumbbell className='w-4 h-4' />
                        </div>
                        <div className='flex-1 min-w-0'>
                          <p className='text-sm font-medium leading-none truncate'>
                            {workout.title}
                          </p>
                          {workout.description && (
                            <p className='text-xs text-muted-foreground mt-1 truncate'>
                              {workout.description}
                            </p>
                          )}
                        </div>
                        {field.value === workout.id && (
                          <Check className='w-4 h-4 ml-auto text-primary shrink-0' />
                        )}
                      </button>
                    ))}

                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </CardContent>
                  <CardFooter className='pt-4'>
                    <div className='flex items-center gap-2 w-full'>
                      <Button
                        type='button'
                        variant='outline'
                        size='icon'
                        className='h-11 w-11 shrink-0'
                        onClick={stepBack}
                      >
                        <ArrowLeft className='w-4 h-4' />
                      </Button>
                      <Button
                        type='button'
                        className='flex-1 h-11 font-semibold'
                        onClick={() => setCurrentStep('confirm')}
                      >
                        Continue <ChevronRight className='w-4 h-4 ml-1.5' />
                      </Button>
                    </div>
                  </CardFooter>
                </Card>
              )}
            />
          )}

          {/* ── STEP 4: CONFIRM ──────────────────────────────────────── */}
          {step === 'confirm' && (
            <Card className='border-border shadow-sm'>
              <CardHeader>
                <div className='flex items-start justify-between gap-2'>
                  <div>
                    <CardTitle className='text-lg'>
                      {noWorkoutSelected
                        ? 'Confirm check-in'
                        : 'Log your exercises'}
                    </CardTitle>
                    <CardDescription>
                      {noWorkoutSelected
                        ? 'Review your stats and save the check-in.'
                        : 'Check off exercises you completed and fill in your details.'}
                    </CardDescription>
                  </div>
                  {formattedDate && (
                    <span className='inline-flex items-center gap-1 text-xs text-muted-foreground mt-0.5 shrink-0'>
                      <CalendarDays className='w-3 h-3' />
                      {formattedDate}
                    </span>
                  )}
                </div>
              </CardHeader>

              <CardContent className='space-y-5'>
                {/* ── No workout: stats summary ── */}
                {noWorkoutSelected && (
                  <div className='rounded-xl border border-border bg-muted/30 divide-y divide-border overflow-hidden'>
                    <div className='flex items-center justify-between px-4 py-3.5'>
                      <span className='text-sm text-muted-foreground flex items-center gap-2'>
                        <Scale className='w-4 h-4' /> Weight
                      </span>
                      <span className='text-sm font-semibold'>
                        {form.getValues('weight')} kg
                      </span>
                    </div>
                    <div className='flex items-center justify-between px-4 py-3.5'>
                      <span className='text-sm text-muted-foreground flex items-center gap-2'>
                        <Utensils className='w-4 h-4' /> Meals
                      </span>
                      <span className='text-sm font-semibold'>
                        {form.getValues('meal_count')}
                      </span>
                    </div>
                    <div className='flex items-center justify-between px-4 py-3.5'>
                      <span className='text-sm text-muted-foreground flex items-center gap-2'>
                        <Dumbbell className='w-4 h-4' /> Workout
                      </span>
                      <span className='text-sm font-semibold text-muted-foreground italic'>
                        None
                      </span>
                    </div>
                  </div>
                )}

                {/* ── Workout selected: progress + exercise list ── */}
                {!noWorkoutSelected && (
                  <>
                    {/* Progress bar */}
                    <div className='space-y-1.5'>
                      <div className='flex justify-between text-xs'>
                        <span className='text-muted-foreground'>
                          {completedExercises.size} / {workoutExercises.length}{' '}
                          exercises
                        </span>
                        <span className='font-medium text-primary'>
                          {completionPercentage}%
                        </span>
                      </div>
                      <div className='h-1.5 bg-muted rounded-full overflow-hidden'>
                        <div
                          className='h-full bg-primary transition-all duration-300 ease-out rounded-full'
                          style={{ width: `${completionPercentage}%` }}
                        />
                      </div>
                    </div>

                    {/* Shortcuts */}
                    {completedExercises.size > 0 && (
                      <div className='flex items-center gap-2 flex-wrap'>
                        <span className='text-xs text-muted-foreground shrink-0'>
                          Quick fill:
                        </span>
                        <span className='text-xs text-muted-foreground/60 italic shrink-0'>
                          — tip: select all exercises first
                        </span>
                        {(
                          [
                            { sets: 3, reps: 12 },
                            { sets: 3, reps: 15 },
                            { sets: 4, reps: 10 },
                            { sets: 4, reps: 12 },
                          ] as const
                        ).map(({ sets, reps }) => (
                          <button
                            key={`${sets}x${reps}`}
                            type='button'
                            onClick={() => handleShortcut(sets, reps)}
                            className='rounded-md border border-border bg-muted/40 px-2.5 py-1 text-xs font-medium text-foreground hover:bg-muted hover:border-muted-foreground/40 transition-colors'
                          >
                            {sets}×{reps}
                          </button>
                        ))}
                      </div>
                    )}

                    {/* Exercise list */}
                    {workoutExercises.length === 0 ? (
                      <p className='text-sm text-muted-foreground text-center py-8'>
                        This workout has no exercises defined.
                      </p>
                    ) : (
                      <div className='space-y-2'>
                        {workoutExercises.map((exercise) => {
                          const isCompleted = completedExercises.has(
                            exercise.id,
                          )
                          const details = exerciseDetails[exercise.id] ?? {}

                          return (
                            <div
                              key={exercise.id}
                              className={cn(
                                'rounded-xl border transition-all duration-200',
                                isCompleted
                                  ? 'bg-primary/8 border-primary/40'
                                  : 'bg-muted/20 border-border',
                              )}
                            >
                              {/* Header row */}
                              <div className='flex items-center gap-3 px-4 py-3.5'>
                                <Checkbox
                                  id={String(exercise.id)}
                                  checked={isCompleted}
                                  onCheckedChange={(checked) =>
                                    handleExerciseToggle(
                                      exercise.id,
                                      checked === true,
                                    )
                                  }
                                  className='h-5 w-5 shrink-0'
                                />
                                <Label
                                  htmlFor={String(exercise.id)}
                                  className={cn(
                                    'flex-1 text-sm font-medium cursor-pointer select-none',
                                    isCompleted &&
                                      'line-through text-muted-foreground',
                                  )}
                                >
                                  {exercise.name}
                                </Label>
                                {isCompleted ? (
                                  <div className='flex items-center justify-center w-5 h-5 rounded-full bg-primary shrink-0'>
                                    <Check className='w-3 h-3 text-primary-foreground' />
                                  </div>
                                ) : (
                                  <ChevronRight className='w-4 h-4 text-muted-foreground shrink-0' />
                                )}
                              </div>

                              {/* Detail inputs */}
                              {isCompleted && (
                                <div className='px-4 pb-4 grid grid-cols-2 sm:grid-cols-4 gap-3'>
                                  {/* Sets */}
                                  <div className='space-y-1.5'>
                                    <Label className='text-xs text-muted-foreground flex items-center gap-1'>
                                      <BarChart2 className='w-3 h-3' /> Sets
                                    </Label>
                                    <div className='flex items-center gap-1'>
                                      <Button
                                        type='button'
                                        variant='outline'
                                        size='icon'
                                        className='h-8 w-8 shrink-0'
                                        onClick={() =>
                                          handleDetailChange(
                                            exercise.id,
                                            'sets',
                                            Math.max(
                                              0,
                                              (details.sets ?? 0) - 1,
                                            ),
                                          )
                                        }
                                        disabled={(details.sets ?? 0) === 0}
                                      >
                                        <Minus className='h-3 w-3' />
                                      </Button>
                                      <span className='flex-1 text-center text-sm font-semibold tabular-nums'>
                                        {details.sets ?? 0}
                                      </span>
                                      <Button
                                        type='button'
                                        variant='outline'
                                        size='icon'
                                        className='h-8 w-8 shrink-0'
                                        onClick={() =>
                                          handleDetailChange(
                                            exercise.id,
                                            'sets',
                                            (details.sets ?? 0) + 1,
                                          )
                                        }
                                      >
                                        <Plus className='h-3 w-3' />
                                      </Button>
                                    </div>
                                  </div>

                                  {/* Reps */}
                                  <div className='space-y-1.5'>
                                    <Label className='text-xs text-muted-foreground flex items-center gap-1'>
                                      <BarChart2 className='w-3 h-3' /> Reps
                                    </Label>
                                    <Input
                                      type='number'
                                      step='1'
                                      min={0}
                                      placeholder='0'
                                      value={details.reps ?? ''}
                                      onChange={(e) =>
                                        handleDetailChange(
                                          exercise.id,
                                          'reps',
                                          e.target.value
                                            ? Number(e.target.value)
                                            : 0,
                                        )
                                      }
                                      className='h-8 text-sm bg-background border-border'
                                    />
                                  </div>

                                  {/* Weight */}
                                  <div className='space-y-1.5'>
                                    <Label className='text-xs text-muted-foreground flex items-center gap-1'>
                                      <Scale className='w-3 h-3' /> Weight
                                    </Label>
                                    <div className='relative'>
                                      <Input
                                        type='number'
                                        step='0.5'
                                        min={0}
                                        placeholder='0'
                                        value={details.weight ?? ''}
                                        onChange={(e) =>
                                          handleDetailChange(
                                            exercise.id,
                                            'weight',
                                            e.target.value
                                              ? Number(e.target.value)
                                              : 0,
                                          )
                                        }
                                        className='h-8 text-sm pr-7 bg-background border-border'
                                      />
                                      <span className='absolute right-2 top-1/2 -translate-y-1/2 text-xs text-muted-foreground'>
                                        kg
                                      </span>
                                    </div>
                                  </div>

                                  {/* Duration */}
                                  <div className='space-y-1.5'>
                                    <Label className='text-xs text-muted-foreground flex items-center gap-1'>
                                      <Timer className='w-3 h-3' /> Duration
                                    </Label>
                                    <div className='relative'>
                                      <Input
                                        type='number'
                                        step='1'
                                        min={0}
                                        placeholder='0'
                                        value={details.duration_minutes ?? ''}
                                        onChange={(e) =>
                                          handleDetailChange(
                                            exercise.id,
                                            'duration_minutes',
                                            e.target.value
                                              ? Number(e.target.value)
                                              : 0,
                                          )
                                        }
                                        className='h-8 text-sm pr-7 bg-background border-border'
                                      />
                                      <span className='absolute right-2 top-1/2 -translate-y-1/2 text-xs text-muted-foreground'>
                                        m
                                      </span>
                                    </div>
                                  </div>
                                </div>
                              )}
                            </div>
                          )
                        })}
                      </div>
                    )}
                  </>
                )}
              </CardContent>

              <CardFooter className='pt-4'>
                <div className='flex items-center gap-2 w-full'>
                  <Button
                    type='button'
                    variant='outline'
                    size='icon'
                    className='h-11 w-11 shrink-0'
                    onClick={stepBack}
                    disabled={isSubmitting}
                  >
                    <ArrowLeft className='w-4 h-4' />
                  </Button>
                  <Button
                    type='submit'
                    form='complete-check-in'
                    className='flex-1 h-11 font-semibold'
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <Loader className='w-4 h-4 mr-2 animate-spin' />
                    ) : (
                      <Check className='w-4 h-4 mr-2' />
                    )}
                    Complete Check-In
                  </Button>
                </div>
              </CardFooter>
            </Card>
          )}
        </FieldGroup>
      </form>
    </div>
  )
}
