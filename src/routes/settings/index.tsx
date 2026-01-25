import { createFileRoute } from '@tanstack/react-router'

import { Separator } from '@/components/ui/separator'
import { H2, Muted } from '@/components/ui/typography'
import { SettingsForm } from '@/components/forms/settings-form'

export const Route = createFileRoute('/settings/')({
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <main className='relative flex flex-col flex-1'>
      <section className='my-6 self-center container flex-1'>
        <div>
          <H2 className='border-none'>User settings</H2>
          <Muted>
            Update the user settings to best fill your fitness goals.
          </Muted>
        </div>

        <Separator className='my-3' />

        <SettingsForm />
      </section>
    </main>
  )
}
