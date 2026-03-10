import z from 'zod'
import { toast } from 'sonner'
import { TargetIcon } from '@radix-ui/react-icons'
import { useRouter } from '@tanstack/react-router'
import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import { Dumbbell, UtensilsCrossed } from 'lucide-react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Small } from '@/components/ui/typography'
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@/components/ui/field'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'

import { upsertSettings } from '@/data/mutations/user-settings'
import { fetchSettingsOptions } from '@/data/queries/fetch-settings'

const userSettingsSchema = z.object({
  goal_weight: z
    .number({ error: 'This field should be a number.' })
    .nonnegative({ error: 'This field cannot be negative.' }),
  goal_daily_meals: z
    .number({ error: 'This field should be a number.' })
    .nonnegative({ error: 'This field cannot be negative.' }),
  goal_weekly_workouts: z
    .number({ error: 'This field should be a number.' })
    .nonnegative({ error: 'This field cannot be negative.' }),
})
export type UserSettingsSchema = z.infer<typeof userSettingsSchema>

export function SettingsForm() {
  const { data: settings } = useQuery(fetchSettingsOptions)

  const form = useForm<UserSettingsSchema>({
    resolver: zodResolver(userSettingsSchema),
    defaultValues: {
      goal_weight: settings?.goal_weight,
      goal_daily_meals: settings?.goal_daily_meals,
      goal_weekly_workouts: settings?.goal_weekly_workouts,
    },
  })

  const queryClient = useQueryClient()
  const router = useRouter()

  const { mutate, isPending: isMutationPending } = useMutation({
    mutationFn: upsertSettings,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['settings'] })
      toast.success('Settings have been updated!', {
        action: {
          label: 'Go back',
          onClick: () => router.navigate({ to: '/' }),
        },
      })
    },
    onError: (err) => {
      console.error('Error:', err)
      toast.error(JSON.stringify(err))
    },
  })

  function onSubmit({
    goal_weight,
    goal_daily_meals,
    goal_weekly_workouts,
  }: UserSettingsSchema) {
    mutate({
      goal_weight,
      goal_daily_meals,
      goal_weekly_workouts,
      id: settings?.id,
    })
  }

  return (
    <Card className='max-w-2xl'>
      <CardHeader>
        <CardTitle>Your Goals</CardTitle>
        <CardDescription>
          Set your personal targets to help track your progress
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form id='settings-form' onSubmit={form.handleSubmit(onSubmit)}>
          <FieldGroup className='space-y-6'>
            <div className='space-y-6'>
              <Controller
                name='goal_weight'
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field>
                    <FieldLabel
                      htmlFor='settings-form-goal_weight'
                      className='flex items-center gap-2 font-medium'
                    >
                      <TargetIcon className='w-4 h-4 text-muted-foreground' />
                      Weight Goal
                    </FieldLabel>
                    <div className='relative'>
                      <Input
                        {...field}
                        id='settings-form-goal_weight'
                        aria-invalid={fieldState.invalid}
                        placeholder='Enter your target weight'
                        type='number'
                        inputMode='numeric'
                        pattern='[0-9]*'
                        onChange={(e) => {
                          const { value } = e.target
                          field.onChange(value === '' ? null : Number(value))
                        }}
                        className='pr-12'
                      />

                      <span className='absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground'>
                        kg
                      </span>
                    </div>
                    <Small className='font-normal text-xs text-muted-foreground'>
                      Your target body weight to achieve
                    </Small>
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />

              <Controller
                name='goal_weekly_workouts'
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field>
                    <FieldLabel
                      htmlFor='settings-form-goal_weekly_workouts'
                      className='flex items-center gap-2 font-medium'
                    >
                      <Dumbbell className='w-4 h-4 text-muted-foreground' />
                      Weekly Workouts Goal
                    </FieldLabel>
                    <div className='relative'>
                      <Input
                        {...field}
                        id='settings-form-goal_weekly_workouts'
                        aria-invalid={fieldState.invalid}
                        placeholder='Enter number of workouts'
                        type='number'
                        inputMode='numeric'
                        pattern='[0-9]*'
                        onChange={(e) => {
                          const { value } = e.target
                          field.onChange(value === '' ? null : Number(value))
                        }}
                        className='pr-20'
                      />
                      <span className='absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground'>
                        per week
                      </span>
                    </div>
                    <Small className='font-normal text-xs text-muted-foreground'>
                      How many workout sessions you aim for each week
                    </Small>
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />

              <Controller
                name='goal_daily_meals'
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field>
                    <FieldLabel
                      htmlFor='settings-form-goal_daily_meals'
                      className='flex items-center gap-2 font-medium'
                    >
                      <UtensilsCrossed className='w-4 h-4 text-muted-foreground' />
                      Daily Meals Amount
                    </FieldLabel>
                    <div className='relative'>
                      <Input
                        {...field}
                        id='settings-form-goal_daily_meals'
                        aria-invalid={fieldState.invalid}
                        placeholder='Enter number of meals'
                        type='number'
                        inputMode='numeric'
                        pattern='[0-9]*'
                        onChange={(e) => {
                          const { value } = e.target
                          field.onChange(value === '' ? null : Number(value))
                        }}
                        className='pr-20'
                      />
                      <span className='absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground'>
                        per day
                      </span>
                    </div>
                    <Small className='font-normal text-xs text-muted-foreground'>
                      Number of meals you plan to eat daily
                    </Small>
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />
            </div>
          </FieldGroup>
        </form>
      </CardContent>

      <Field className='w-full px-4' orientation='horizontal'>
        <Button
          type='submit'
          form='settings-form'
          size='lg'
          disabled={isMutationPending}
          className='w-full'
        >
          Save Goals
        </Button>
      </Field>
    </Card>
  )
}
