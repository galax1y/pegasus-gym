import { toast } from 'sonner'
import { useQuery } from '@tanstack/react-query'
import { createFileRoute, useRouter } from '@tanstack/react-router'

import { Skeleton } from '@/components/ui/skeleton'
import { H1, H2 } from '@/components/ui/typography'
import { KpiCard, Tone } from '@/components/kpi-card'
import { ChartAreaInteractive } from '@/components/charts/test-chart'
import { CompleteCheckInForm } from '@/components/forms/complete-check-in-form'

import { fetchKpisOptions } from '@/data/queries/fetch-kpis'
import { fetchSettingsOptions } from '@/data/queries/fetch-settings'
import { fetchKpisInIntervalOptions } from '@/data/queries/fetch-kpis-in-interval'

export const Route = createFileRoute('/')({
  component: App,
})

function App() {
  const { data: settings, isPending } = useQuery(fetchSettingsOptions)
  const { data: kpis, isPending: isKpisPending } = useQuery(fetchKpisOptions)
  const { data: temporalKpis, isPending: isTemporalKpisPending } = useQuery(
    fetchKpisInIntervalOptions,
  )

  console.log(temporalKpis)

  const router = useRouter()

  if (isPending || isKpisPending || isTemporalKpisPending) {
    return <AppSkeleton />
  }

  if (!settings) {
    toast.warning('Fill your settings to proceed.')
    router.navigate({ to: '/settings' })
  }

  const latest = kpis?.weight_this_month?.latest_checkin?.weight
  const first = kpis?.weight_this_month?.first_checkin?.weight

  const weightVariationPercent =
    latest && first && first !== 0 ? ((latest - first) / first) * 100 : null

  const trend = weightVariationPercent
    ? weightVariationPercent > 0.5
      ? 'up'
      : weightVariationPercent < 0.5
        ? 'down'
        : 'flat'
    : 'flat'

  let weightTone: Tone = 'default'
  if (latest && first && settings) {
    const latestDistance = Math.abs(latest - settings.goal_weight)
    const firstDistance = Math.abs(first - settings.goal_weight)
    weightTone = latestDistance < firstDistance ? 'success' : 'danger'
  }

  return (
    <main className='relative flex flex-col flex-1'>
      <div className='container self-center my-6'>
        <H1 className='font-pretty text-center font-light'>Pegasus Gym</H1>
        {kpis && settings && (
          <div className='mt-6 flex flex-row gap-4'>
            <KpiCard
              label='Weight this month'
              value={kpis.weight_this_month?.latest_checkin?.weight ?? '-'}
              delta={`${weightVariationPercent?.toFixed(2) ?? '- '}%`}
              trend={trend}
              tone={weightTone}
              size='lg'
              caption={`Goal: ${settings.goal_weight} kg`}
              className='flex-1'
            />

            <KpiCard
              label='Workouts this month'
              value={kpis.workouts_this_month}
              caption={`Goal: ${settings && settings.goal_weekly_workouts * 4} workouts`}
              size='lg'
              tone='default'
              className='flex-1'
            />

            <KpiCard
              label='Meal goals this month'
              value={kpis.meal_amount_percentage}
              size='lg'
              caption={`Goal: ${settings && settings.goal_daily_meals * 4} meals`}
              className='flex-1'
            />
          </div>
        )}

        <div className='mt-6'>
          <H2 className='mb-2 border-none'>Daily check-in</H2>
          <CompleteCheckInForm />
        </div>

        <div className='mt-6'>
          <H2 className='mb-2 border-none'>Stats</H2>
          {temporalKpis ? (
            <ChartAreaInteractive kpis={temporalKpis} />
          ) : (
            <Skeleton className='w-24 h-8' />
          )}
        </div>

        <pre>{JSON.stringify(temporalKpis, null, 2)}</pre>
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
