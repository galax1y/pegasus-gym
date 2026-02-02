'use client'

import z from 'zod'
import { toast } from 'sonner'
import { format, isToday } from 'date-fns'
import { Check, Scale, Utensils, Dumbbell } from 'lucide-react'
import { ArrowRightIcon, PlusIcon, TimerIcon } from '@radix-ui/react-icons'
import { useMutation, useQueries, useQueryClient } from '@tanstack/react-query'

import * as React from 'react'

import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { H3, Lead, List, Small } from '@/components/ui/typography'
import { RegisterSessionForm } from '@/components/forms/register-session-form'

import { cn } from '@/lib/utils'

import { upsertCheckIn } from '@/data/mutations/check-in'
import { fetchSessionsOptions } from '@/data/queries/fetch-sessions'
import { fetchCheckInsOptions } from '@/data/queries/fetch-check-ins'
import { fetchExercisesOptions } from '@/data/queries/fetch-exercises'
import { fetchWorkoutsWithExercisesOptions } from '@/data/queries/fetch-workouts-with-exercises'

interface CheckInData {
  weight: number | null
  meal_count: number | null
  session_id: number | null
}

type Step = 'idle' | 'weight' | 'meals' | 'session' | 'complete'

const steps: { key: Step; label: string; icon: React.ElementType }[] = [
  { key: 'weight', label: 'Weight', icon: Scale },
  { key: 'meals', label: 'Meals', icon: Utensils },
  { key: 'session', label: 'Session', icon: Dumbbell },
]

const checkInSchema = z.object({
  date: z.date(),
  weight: z
    .number({ error: 'Field should be a number.' })
    .nonnegative({ error: 'Field should be a positive number.' }),
  meal_count: z
    .number({ error: 'Field should be a number.' })
    .nonnegative({ error: 'Field should be a positive number.' }),
  session_id: z
    .number({ error: 'Select a valid session.' })
    .nonnegative({ error: 'Select a valid session.' })
    .nullable(),
})
export type CheckInSchema = z.infer<typeof checkInSchema>

export function DailyCheckIn() {
  const [
    { data: checkIn },
    { data: sessions },
    { data: workouts },
    { data: exercises },
  ] = useQueries({
    queries: [
      fetchCheckInsOptions({ date: new Date() }),
      fetchSessionsOptions,
      fetchWorkoutsWithExercisesOptions,
      fetchExercisesOptions,
    ],
  })

  const [currentStep, setCurrentStep] = React.useState<Step>('idle')
  const [data, setData] = React.useState<CheckInData>({
    weight: null,
    meal_count: null,
    session_id: null,
  })
  const [inputValue, setInputValue] = React.useState('')

  const today = new Date()
  const sessionToday = sessions?.find((s) => isToday(s.performed_at))

  const workoutForTodaySession = workouts?.find(
    (w) => w.id === sessionToday?.workout_id,
  )
  const exercisesForTodaySession = exercises?.filter((e) =>
    workoutForTodaySession?.exercise_ids.includes(e.id),
  )

  const handleStart = () => {
    setCurrentStep('weight')
    setInputValue('')
  }

  const handleNext = () => {
    if (currentStep === 'weight') {
      const weight = parseFloat(inputValue)
      if (!isNaN(weight) && weight > 0) {
        setData((prev) => ({ ...prev, weight }))
        setCurrentStep('meals')
        setInputValue('')
      }
    } else if (currentStep === 'meals') {
      const meals = parseInt(inputValue)
      if (!isNaN(meals) && meals > 0) {
        setData((prev) => ({ ...prev, meal_count: meals }))
        setCurrentStep('session')
        setInputValue('')
      }
    }
  }

  const handleSessionSelect = (value: string) => {
    const sessionId = parseInt(value)
    setData((prev) => ({ ...prev, session_id: sessionId }))
    setCurrentStep('complete')
  }

  const handleReset = () => {
    setCurrentStep('idle')
    setData({ weight: null, meal_count: null, session_id: null })
    setInputValue('')
  }

  const queryClient = useQueryClient()

  const { mutate, isPending: isMutationPending } = useMutation({
    mutationFn: upsertCheckIn,
    onSuccess: () => {
      queryClient.invalidateQueries()
      toast.success('Check in created successfully.')
      setCurrentStep('idle')
    },
    onError: (err) => {
      toast.error(JSON.stringify(err))
    },
  })

  const handleSubmit = () => {
    const parsed = checkInSchema.parse({
      date: new Date(),
      ...data,
    })

    mutate({
      date: parsed.date,
      meal_count: parsed.meal_count,
      session_id: parsed.session_id,
      weight: parsed.weight,
      id: checkIn?.id,
    })
  }

  const getStepStatus = (stepKey: Step) => {
    const stepOrder: Step[] = ['weight', 'meals', 'session']
    const currentIndex = stepOrder.indexOf(currentStep)
    const stepIndex = stepOrder.indexOf(stepKey)

    if (currentStep === 'complete') return 'complete'
    if (currentStep === 'idle') return 'pending'
    if (stepIndex < currentIndex) return 'complete'
    if (stepIndex === currentIndex) return 'active'
    return 'pending'
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleNext()
    }
  }

  return (
    <div className='w-full rounded-lg border bg-card'>
      <div className='flex items-center justify-between border-b px-4 py-3'>
        <div className='flex items-center gap-3'>
          <div className='flex size-8 items-center justify-center rounded-full bg-primary/10'>
            {checkIn ? (
              <Check className='size-4 text-primary' />
            ) : (
              <TimerIcon className='size-4 text-primary' />
            )}
          </div>
          <div>
            <H3 className='text-sm font-medium text-foreground'>
              {checkIn ? 'You have checked in today!' : 'Check-in'}
            </H3>
            <p className='mt-1 text-xs text-muted-foreground'>
              {format(today, 'PPP')}
            </p>

            <Small className='text-muted-foreground'>
              {sessionToday
                ? `${workoutForTodaySession?.title}, ${checkIn?.meal_count} meals`
                : 'No workout'}
            </Small>
          </div>
        </div>

        <div className='space-x-2 flex items-center'>
          {currentStep !== 'idle' && (
            <Button
              disabled={isMutationPending}
              onClick={handleReset}
              variant='outline'
              size='sm'
            >
              Reset
            </Button>
          )}

          {currentStep === 'idle' && (
            <Button
              disabled={isMutationPending || !!checkIn}
              onClick={handleStart}
              size='sm'
              className='gap-1.5'
            >
              <>
                <PlusIcon />
                New Check-in
              </>
            </Button>
          )}

          {currentStep === 'complete' && (
            <Button
              disabled={isMutationPending}
              onClick={handleSubmit}
              size='sm'
            >
              Submit
            </Button>
          )}
        </div>
      </div>

      {/* Steps Progress */}
      {currentStep !== 'idle' && (
        <div className='border-b px-4 py-3'>
          <div className='flex items-center gap-2'>
            {steps.map((step, index) => {
              const status = getStepStatus(step.key)
              const Icon = step.icon
              return (
                <React.Fragment key={step.key}>
                  <div className='flex items-center gap-2'>
                    <div
                      className={cn(
                        'flex size-7 items-center justify-center rounded-full border-2 transition-colors',
                        status === 'complete' &&
                          'border-primary bg-primary text-primary-foreground',
                        status === 'active' &&
                          'border-primary bg-primary/10 text-primary',
                        status === 'pending' &&
                          'border-muted-foreground/30 bg-muted text-muted-foreground',
                      )}
                    >
                      {status === 'complete' ? (
                        <Check className='size-3.5' />
                      ) : (
                        <Icon className='size-3.5' />
                      )}
                    </div>
                    <span
                      className={cn(
                        'text-xs font-medium transition-colors',
                        status === 'complete' && 'text-primary',
                        status === 'active' && 'text-foreground',
                        status === 'pending' && 'text-muted-foreground',
                      )}
                    >
                      {step.label}
                    </span>
                  </div>
                  {index < steps.length - 1 && (
                    <div
                      className={cn(
                        'h-0.5 flex-1 rounded-full transition-colors',
                        getStepStatus(steps[index + 1].key) !== 'pending'
                          ? 'bg-primary'
                          : 'bg-muted-foreground/20',
                      )}
                    />
                  )}
                </React.Fragment>
              )
            })}
          </div>
        </div>
      )}

      {/* Input Area */}
      {currentStep !== 'idle' && currentStep !== 'complete' && (
        <div className='flex items-center gap-3 px-4 py-4'>
          {currentStep === 'weight' && (
            <>
              <div className='flex-1'>
                <Label className='mb-1.5 block text-xs font-medium text-muted-foreground'>
                  Weight (kg){' '}
                </Label>
                <div className='flex items-center gap-4 my-3'>
                  <Input
                    type='number'
                    placeholder='Enter your weight'
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onKeyDown={handleKeyDown}
                    autoFocus
                    step='0.1'
                    min='0'
                  />

                  <Button
                    onClick={handleNext}
                    size='sm'
                    disabled={!inputValue || parseFloat(inputValue) <= 0}
                  >
                    Next
                  </Button>
                </div>

                {checkIn && (
                  <Label className='mt-2 block text-xs font-medium text-muted-foreground'>
                    Currently registered check-in weight is:{' '}
                    <b>{checkIn.weight} kg</b>
                  </Label>
                )}
              </div>
            </>
          )}
          {currentStep === 'meals' && (
            <>
              <div className='flex-1'>
                <label className='mb-1.5 block text-xs font-medium text-muted-foreground'>
                  Meal Count
                </label>

                <div className='flex items-center gap-4 my-3'>
                  <Input
                    type='number'
                    placeholder='How many meals today?'
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onKeyDown={handleKeyDown}
                    autoFocus
                    min='1'
                    max='10'
                    className=''
                  />

                  <Button
                    onClick={handleNext}
                    size='sm'
                    disabled={!inputValue || parseInt(inputValue) <= 0}
                  >
                    Next
                  </Button>
                </div>
                {checkIn && (
                  <Label className='mt-2 block text-xs font-medium text-muted-foreground'>
                    Currently registered meal count is:{' '}
                    <b>{checkIn.meal_count} meals</b>
                  </Label>
                )}
              </div>
            </>
          )}

          {currentStep === 'session' && (
            <div className='flex-1'>
              <div className='mb-2 flex items-center justify-between'>
                <Label className='block text-xs font-medium text-muted-foreground'>
                  Register your workout session
                </Label>
                {!sessionToday && (
                  <Button
                    className=''
                    size='sm'
                    onClick={() => setCurrentStep('complete')}
                  >
                    No workout today
                    <ArrowRightIcon />
                  </Button>
                )}
              </div>
              {sessionToday ? (
                <>
                  <Lead>{workoutForTodaySession?.title}</Lead>

                  <List className='mt-0'>
                    {exercisesForTodaySession?.map((e) => (
                      <li className='text-sm'>{e.name}</li>
                    ))}
                  </List>

                  <Button
                    size='sm'
                    onClick={() =>
                      handleSessionSelect(sessionToday.id.toString())
                    }
                  >
                    Confirm <ArrowRightIcon />
                  </Button>
                </>
              ) : (
                <RegisterSessionForm />
              )}

              {/* <Select onValueChange={handleSessionSelect}>
                <SelectTrigger className='w-full'>
                  <SelectValue placeholder='Select todaya session' />
                </SelectTrigger>
                <SelectContent position='popper'>
                  <SelectItem value='no-workout'>No workout</SelectItem>
                  {sessions &&
                    sessions
                      .filter(
                        (s) =>
                          s.performed_at.getDate === new Date(today).getDate,
                      )
                      .map((session) => {
                        const workout = workouts?.find(
                          (w) => w.id === session.workout_id,
                        )

                        return (
                          <SelectItem
                            key={session.id}
                            value={session.id.toString()}
                          >
                            {workout?.title ?? 'Not found.'}{' '}
                            {format(session.performed_at, 'PPP')}
                          </SelectItem>
                        )
                      })}
                </SelectContent>
              </Select> */}
            </div>
          )}
        </div>
      )}

      {/* Completed Summary */}
      {currentStep === 'complete' && (
        <div className='px-4 py-4'>
          <div className='grid grid-cols-3 gap-4'>
            <div className='rounded-md bg-muted/50 p-3 text-center'>
              <Scale className='mx-auto mb-1 size-4 text-muted-foreground' />
              <p className='text-lg font-semibold text-foreground'>
                {checkIn?.weight ?? data.weight} kg
              </p>
              <p className='text-xs text-muted-foreground'>Weight</p>
            </div>
            <div className='rounded-md bg-muted/50 p-3 text-center'>
              <Utensils className='mx-auto mb-1 size-4 text-muted-foreground' />
              <p className='text-lg font-semibold text-foreground'>
                {data.meal_count}
              </p>
              <p className='text-xs text-muted-foreground'>Meals</p>
            </div>
            <div className='rounded-md bg-muted/50 p-3 text-center'>
              <Dumbbell className='mx-auto mb-1 size-4 text-muted-foreground' />
              <p className='text-lg font-semibold text-foreground'>
                {data.session_id
                  ? workouts?.find(
                      (workout) =>
                        workout.id ===
                        sessions?.find(
                          (session) => session.id === data?.session_id,
                        )?.workout_id,
                    )?.title
                  : 'No workout'}
              </p>
              <p className='text-xs text-muted-foreground'>
                {exercisesForTodaySession?.length} Exercises
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
