import { toast } from 'sonner'
import { useQuery } from '@tanstack/react-query'
import { createFileRoute, Link, useRouter } from '@tanstack/react-router'

import { KpiCard } from '@/components/kpi-card'
import { Button } from '@/components/ui/button'
import { H2 } from '@/components/ui/typography'
import { Skeleton } from '@/components/ui/skeleton'
import { RegisterSessionModal } from '@/components/modals/register-session-modal'

import { fetchSettingsOptions } from '@/data/queries/fetch-settings'

export const Route = createFileRoute('/')({
  component: App,
})

function App() {
  const { data: settings, isPending } = useQuery(fetchSettingsOptions)
  const router = useRouter()

  if (isPending) {
    return <AppSkeleton />
  }

  if (!settings) {
    toast.warning('Fill your settings to proceed.')
    router.navigate({ to: '/settings' })
  }

  return (
    <main className='relative flex flex-col flex-1'>
      <div className='container self-center my-6'>
        <div className='flex items-center justify-between'>
          <div className='space-x-2'>
            <Link to='/new/exercise'>
              <Button size='sm'>New exercise</Button>
            </Link>

            <Link to='/new/workout'>
              <Button size='sm'>New workout</Button>
            </Link>

            <RegisterSessionModal />
          </div>
        </div>

        <div className='mt-6 flex flex-row gap-4'>
          <KpiCard
            label='Weight variation'
            value={5}
            trend='up'
            delta='25 pounds this week'
            size='lg'
            tone='success'
            caption='Keep going bro'
            className='flex-1'
          />

          <KpiCard
            label='Workouts this month'
            value={100}
            caption='goal: 16 workouts'
            size='lg'
            tone='danger'
            className='flex-1'
          />

          <KpiCard
            label='Workouts this month'
            value={100}
            size='lg'
            caption='goal: 16 workouts'
            className='flex-1'
          />
        </div>

        <div className='mt-6'>
          <H2 className='border-none'>Daily check-in</H2>
          {/* <Card>
            <CardContent className='flex justify-between gap-4'>
              <div className='flex-1 bg-red-500'>vai</div>
              <div className='flex-1 bg-blue-500'>la</div>
              <div className='flex-1 bg-green-500'>meu</div>
              <div className='flex-1 bg-amber-500'>mano</div>
            </CardContent>
          </Card> */}
          {/* <DailyCheckInSteps checkin={null} settings={settings} /> */}
        </div>
      </div>
    </main>
  )
}

const AppSkeleton = () => (
  <main className='relative flex flex-col flex-1'>
    <div className='container self-center my-6'>
      <div className='mt-6 flex flex-row gap-4 h-32'>
        <Skeleton className='flex-1 h-full' />
        <Skeleton className='flex-1 h-full' />
        <Skeleton className='flex-1 h-full' />
      </div>

      <div className='mt-6'>
        <H2 className='text-muted-foreground animate-pulse border-none'>
          Daily check-in
        </H2>
        <Skeleton className='w-full h-16' />
      </div>
    </div>
  </main>
)
