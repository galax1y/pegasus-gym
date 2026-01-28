'use client'

import z from 'zod'
import { toast } from 'sonner'
import { PlusIcon } from '@radix-ui/react-icons'
import { Check, Scale, Utensils, Dumbbell } from 'lucide-react'
import { useMutation, useQueries, useQueryClient } from '@tanstack/react-query'

import * as React from 'react'

import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectItem,
  SelectValue,
  SelectTrigger,
  SelectContent,
} from '@/components/ui/select'

import { cn } from '@/lib/utils'

import { upsertCheckIn } from '@/data/mutations/check-in'
import { fetchSessionsOptions } from '@/data/queries/fetch-sessions'
import { fetchWorkoutsOptions } from '@/data/queries/fetch-workouts'
import { fetchCheckInsOptions } from '@/data/queries/fetch-check-ins'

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
  const [{ data: checkIn }, { data: sessions }, { data: workouts }] =
    useQueries({
      queries: [
        fetchCheckInsOptions({ date: new Date() }),
        fetchSessionsOptions,
        fetchWorkoutsOptions,
      ],
    })

  const [currentStep, setCurrentStep] = React.useState<Step>('idle')
  const [data, setData] = React.useState<CheckInData>({
    weight: null,
    meal_count: null,
    session_id: null,
  })
  const [inputValue, setInputValue] = React.useState('')

  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  })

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
      queryClient.invalidateQueries({ queryKey: ['check-ins'] })
      toast.success('Exercise created successfully.')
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
    <div className='w-full rounded-lg border bg-card md:max-w-1/2'>
      {/* Header Row */}
      <div className='flex items-center justify-between border-b px-4 py-3'>
        <div className='flex items-center gap-3'>
          <div className='flex size-8 items-center justify-center rounded-full bg-primary/10'>
            <Check className='size-4 text-primary' />
          </div>
          <div>
            <h3 className='text-sm font-medium text-foreground'>
              Daily Check-in
            </h3>
            <p className='text-xs text-muted-foreground'>{today}</p>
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
              disabled={isMutationPending}
              onClick={handleStart}
              size='sm'
              className='gap-1.5'
            >
              <PlusIcon />
              New Check-in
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
                <label className='mb-1.5 block text-xs font-medium text-muted-foreground'>
                  Weight (kg)
                </label>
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
              </div>
              <Button
                onClick={handleNext}
                size='sm'
                className='mt-5'
                disabled={!inputValue || parseFloat(inputValue) <= 0}
              >
                Next
              </Button>
            </>
          )}

          {currentStep === 'meals' && (
            <>
              <div className='flex-1'>
                <label className='mb-1.5 block text-xs font-medium text-muted-foreground'>
                  Meal Count
                </label>
                <Input
                  type='number'
                  placeholder='How many meals today?'
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={handleKeyDown}
                  autoFocus
                  min='1'
                  max='10'
                />
              </div>
              <Button
                onClick={handleNext}
                size='sm'
                className='mt-5'
                disabled={!inputValue || parseInt(inputValue) <= 0}
              >
                Next
              </Button>
            </>
          )}

          {currentStep === 'session' && (
            <div className='flex-1'>
              <label className='mb-1.5 block text-xs font-medium text-muted-foreground'>
                Session
              </label>
              <Select onValueChange={handleSessionSelect}>
                <SelectTrigger className='w-full'>
                  <SelectValue placeholder='Select a session' />
                </SelectTrigger>
                <SelectContent position='popper'>
                  <SelectItem value='no-workout'>No workout</SelectItem>
                  {sessions &&
                    sessions.map((session) => (
                      <SelectItem
                        key={session.id}
                        value={session.id.toString()}
                      >
                        {session.id}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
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
                {data.weight} kg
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
                {sessions && workouts && data.session_id
                  ? workouts.find(
                      (workout) =>
                        workout.id ===
                        sessions.find(
                          (session) => session.id === data.session_id,
                        )?.workout_id,
                    )?.title
                  : 'No workout'}
              </p>
              <p className='text-xs text-muted-foreground'>Workout</p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
