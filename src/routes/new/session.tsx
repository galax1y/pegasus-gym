import { createFileRoute } from '@tanstack/react-router'

import { Separator } from '@/components/ui/separator'
import { H2, Muted } from '@/components/ui/typography'
import { RegisterSessionForm } from '@/components/forms/register-session-form'

export const Route = createFileRoute('/new/session')({
  component: NewSessionPage,
})

function NewSessionPage() {
  return (
    <main className='relative flex flex-col flex-1'>
      <section className='my-6 self-center container flex-1'>
        <div>
          <H2 className='border-none'>Registering a workout session</H2>
          <Muted>Fill the form to create a new session</Muted>
        </div>

        <Separator className='my-3' />

        <RegisterSessionForm />
      </section>
    </main>
  )
}
