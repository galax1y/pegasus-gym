import { Settings } from 'lucide-react'
import { createFileRoute } from '@tanstack/react-router'

import { SettingsForm } from '@/components/forms/settings-form'

export const Route = createFileRoute('/settings/')({
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <main className='relative flex flex-col flex-1'>
      <section className='my-6 self-center container flex-1'>
        <div className='mb-8 flex items-center gap-3'>
          <div className='flex h-10 w-10 items-center justify-center rounded-lg bg-primary'>
            <Settings className='h-5 w-5 text-primary-foreground' />
          </div>
          <div>
            <h1 className='text-2xl font-semibold tracking-tight text-foreground'>
              Settings
            </h1>
            <p className='text-sm text-muted-foreground'>
              Configure your fitness and nutrition goals
            </p>
          </div>
        </div>

        <SettingsForm />
      </section>
    </main>
  )
}
