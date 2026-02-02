import { toast } from 'sonner'
import { useQuery } from '@tanstack/react-query'
import { createFileRoute, useRouter } from '@tanstack/react-router'

import { KpiCard } from '@/components/kpi-card'
import { Skeleton } from '@/components/ui/skeleton'
import { H1, H2 } from '@/components/ui/typography'
import { DailyCheckIn } from '@/components/daily-check-in'

import { fetchKpisOptions } from '@/data/queries/fetch-kpis'
import { fetchSettingsOptions } from '@/data/queries/fetch-settings'

export const Route = createFileRoute('/')({
  component: App,
})

function App() {
  const { data: settings, isPending } = useQuery(fetchSettingsOptions)
  const { data: kpis, isPending: isKpisPending } = useQuery(fetchKpisOptions)
  const router = useRouter()

  if (isPending || isKpisPending) {
    return <AppSkeleton />
  }

  if (!settings) {
    toast.warning('Fill your settings to proceed.')
    router.navigate({ to: '/settings' })
  }

  const latest = kpis?.weight_this_month?.latest_checkin?.weight
  const first = kpis?.weight_this_month?.first_checkin?.weight

  const weightVariationPercent =
    typeof latest === 'number' && typeof first === 'number' && first !== 0
      ? ((latest - first) / first) * 100
      : null

  return (
    <main className='relative flex flex-col flex-1'>
      <div className='container self-center my-6'>
        <H1 className='font-pretty text-center font-light'>Pegasus Gym</H1>
        {kpis && settings && (
          <div className='mt-6 flex flex-row gap-4'>
            <KpiCard
              label='Weight this month'
              value={kpis.weight_this_month?.latest_checkin?.weight ?? '-'}
              delta={weightVariationPercent ?? undefined}
              trend='up'
              size='lg'
              tone='success'
              caption={`Goal: ${settings.goal_weight} kg`}
              className='flex-1'
            />

            <KpiCard
              label='Workouts this month'
              value={kpis.workouts_this_month}
              caption={`Goal: ${settings && settings.goal_weekly_workouts * 4} workouts`}
              size='lg'
              tone='danger'
              className='flex-1'
            />

            <KpiCard
              label='Meal goals this month'
              value={100}
              size='lg'
              caption='goal: 16 workouts'
              className='flex-1'
            />
          </div>
        )}

        <div className='mt-6'>
          <H2 className='mb-2 border-none'>Daily check-in</H2>
          <DailyCheckIn />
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
