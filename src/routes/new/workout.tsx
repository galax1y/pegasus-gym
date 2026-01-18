import { createFileRoute } from '@tanstack/react-router'

import { Separator } from '@/components/ui/separator'
import { H2, Muted } from '@/components/ui/typography'
import { CreateWorkoutForm } from '@/components/forms/create-workout-form'

export const Route = createFileRoute('/new/workout')({
  component: NewWorkoutPage,
})

function NewWorkoutPage() {
  return (
    <main className='relative flex flex-col flex-1'>
      <section className='my-6 self-center container flex-1'>
        <div>
          <H2 className='border-none'>Creating a new workout</H2>
          <Muted>Fill the form to create a new workout</Muted>
        </div>

        <Separator className='my-3' />

        <CreateWorkoutForm />
      </section>
    </main>
  )
}
