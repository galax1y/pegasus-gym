import { z } from 'zod'
import { useQuery } from '@tanstack/react-query'
import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'

import { useState } from 'react'

import { Input } from '../ui/input'
import { Button } from '../ui/button'
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldDescription,
} from '../ui/field'
import {
  InputGroup,
  InputGroupAddon,
  InputGroupText,
  InputGroupTextarea,
} from '../ui/input-group'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '../ui/dialog'

import { fetchExercisesOptions } from '@/data/queries/fetch-exercises'

const exerciseSchema = z.object({
  exercise_id: z
    .number({ error: `'exercise_id' should be a number.` })
    .positive({ error: `Invalid 'exercise_id'.` }),
  position: z
    .number({ error: `'position' should be a number.` })
    .positive({ error: `'position' must be positive.` }),
})

const createWorkoutSchema = z.object({
  title: z.string().min(3, 'Workout title should be more descriptive.'),
  description: z.string().max(100, { error: 'Max 100 characters.' }).optional(),
  exercises: z
    .array(exerciseSchema)
    .min(1, { error: 'Workout should have at least one exercise.' }),
})

export function CreateWorkoutModal() {
  const [open, setOpen] = useState<boolean>(false)
  const { data: exercises, isPending } = useQuery(fetchExercisesOptions)

  const form = useForm<z.infer<typeof createWorkoutSchema>>({
    resolver: zodResolver(createWorkoutSchema),
    defaultValues: {
      title: '',
      description: '',
      exercises: [],
    },
  })

  function onSubmit(data: z.infer<typeof createWorkoutSchema>) {
    const { title, description, exercises } = data
    console.log('Form values:', title, description, exercises)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger>New workout</DialogTrigger>

      <DialogContent className='min-w-4xl w-full'>
        <DialogHeader>
          <DialogTitle>Create new workout</DialogTitle>
          <DialogDescription>
            Fill the information below to create a new workout.
          </DialogDescription>
        </DialogHeader>

        <form id='create-workout-form' onSubmit={form.handleSubmit(onSubmit)}>
          <FieldGroup className='grid grid-cols-2 px-3'>
            <div className='space-y-4'>
              <Controller
                name='title'
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field>
                    <FieldLabel>Title</FieldLabel>
                    <Input
                      {...field}
                      id='create-workout-form-title'
                      aria-invalid={fieldState.invalid}
                      placeholder='ex.: Push workout'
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
                  <Field>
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

                    <FieldDescription>
                      Any details about this workout.
                    </FieldDescription>
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />
            </div>

            <div className='bg-red-500 w-full'>ARRAY DE EXERCICIOS</div>
          </FieldGroup>
        </form>

        <DialogFooter>
          <Field className='' orientation='horizontal'>
            <Button onClick={() => form.reset()} variant='outline'>
              Reset
            </Button>
            <Button type='submit' form='create-workout-form'>
              Submit
            </Button>
          </Field>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
