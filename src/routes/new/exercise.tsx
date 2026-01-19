import { createFileRoute } from '@tanstack/react-router'

import { Separator } from '@/components/ui/separator'
import { H2, Muted } from '@/components/ui/typography'
import { CreateExerciseForm } from '@/components/forms/create-exercise-form'

export const Route = createFileRoute('/new/exercise')({
  component: NewExercisePage,
})

function NewExercisePage() {
  return (
    <main className='relative flex flex-col flex-1'>
      <section className='my-6 self-center container flex-1'>
        <div>
          <H2 className='border-none'>Creating a new exercise</H2>
          <Muted>Fill the form to create a new exercise</Muted>
        </div>

        <Separator className='my-3' />

        <CreateExerciseForm />
      </section>
    </main>
  )
}
