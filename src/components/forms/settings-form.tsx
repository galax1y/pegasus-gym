import z from 'zod'
import { toast } from 'sonner'
import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@/components/ui/field'

import Settings from '@/models/settings'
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

interface SettingsFormProps {
  settings: Settings | undefined
}

export function SettingsForm() {
  const { data: settings, isPending } = useQuery(fetchSettingsOptions)

  if (isPending) {
    return <Skeleton className='w-full h-32' />
  }

  const form = useForm<UserSettingsSchema>({
    resolver: zodResolver(userSettingsSchema),
    defaultValues: {
      goal_weight: settings?.goal_weight,
      goal_daily_meals: settings?.goal_daily_meals,
      goal_weekly_workouts: settings?.goal_weekly_workouts,
    },
  })

  const queryClient = useQueryClient()

  const {
    mutate,
    isPending: isMutationPending,
    isSuccess,
  } = useMutation({
    mutationFn: upsertSettings,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['settings'] })
      toast.success('Settings were created/updated successfully.')
    },
    onError: (err) => {
      console.error(err)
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
    <>
      <form id='settings-form' onSubmit={form.handleSubmit(onSubmit)}>
        <FieldGroup className='grid px-3'>
          <div className='space-y-4'>
            <Controller
              name='goal_weight'
              control={form.control}
              render={({ field, fieldState }) => (
                <Field>
                  <FieldLabel>Your weight goal</FieldLabel>
                  <Input
                    {...field}
                    id='settings-form-goal_weight'
                    aria-invalid={fieldState.invalid}
                    placeholder='75 kg'
                    type='number'
                    inputMode='numeric'
                    pattern='[0-9]*'
                    onChange={(e) => {
                      const { value } = e.target
                      field.onChange(value === '' ? null : Number(value))
                    }}
                  />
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
                  <FieldLabel>How many workouts a week?</FieldLabel>
                  <Input
                    {...field}
                    id='settings-form-goal_weekly_workouts'
                    aria-invalid={fieldState.invalid}
                    placeholder='42 workouts a week'
                    type='number'
                    inputMode='numeric'
                    pattern='[0-9]*'
                    onChange={(e) => {
                      const { value } = e.target
                      field.onChange(value === '' ? null : Number(value))
                    }}
                  />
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
                  <FieldLabel>
                    How many meals are you aiming for daily?
                  </FieldLabel>
                  <Input
                    {...field}
                    id='settings-form-goal_daily_meals'
                    aria-invalid={fieldState.invalid}
                    placeholder='5 meals'
                    type='number'
                    inputMode='numeric'
                    pattern='[0-9]*'
                    onChange={(e) => {
                      const { value } = e.target
                      field.onChange(value === '' ? null : Number(value))
                    }}
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
          </div>
        </FieldGroup>
      </form>

      <Field className='flex justify-end mt-6' orientation='horizontal'>
        <Button
          type='submit'
          form='settings-form'
          size='lg'
          disabled={isMutationPending}
        >
          Submit
        </Button>
      </Field>
    </>
  )
}
