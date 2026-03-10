'use client'

import { useQuery } from '@tanstack/react-query'
import {
  Area,
  Bar,
  CartesianGrid,
  ComposedChart,
  ReferenceLine,
  XAxis,
  YAxis,
} from 'recharts'

import * as React from 'react'

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart'

import CheckIn from '@/models/checkin'
import { fetchSettingsOptions } from '@/data/queries/fetch-settings'

const chartConfig = {
  weight: {
    label: 'Weight (kg)',
    color: 'var(--chart-1)',
  },
  meal_count: {
    label: 'Meals',
    color: '#60a5fa',
  },
} satisfies ChartConfig

interface ChartAreaInteractiveProps {
  kpis: CheckIn[]
}

export function ChartAreaInteractive({ kpis }: ChartAreaInteractiveProps) {
  const [timeRange, setTimeRange] = React.useState('30d')

  const { data: settings } = useQuery(fetchSettingsOptions)

  const filteredData = React.useMemo(() => {
    const now = new Date()
    const daysToSubtract =
      timeRange === '7d' ? 7 : timeRange === '30d' ? 30 : 90
    const cutoff = new Date(now)
    cutoff.setDate(cutoff.getDate() - daysToSubtract)

    // Normalise item.date to a YYYY-MM-DD string regardless of whether
    // CheckIn.date is typed as Date or string at runtime
    const toDateStr = (d: Date | string) =>
      d instanceof Date
        ? d.toISOString().split('T')[0]
        : String(d).split('T')[0]

    // Index check-ins by date string for O(1) lookup
    const byDate = new Map(
      kpis
        .filter((item) => new Date(item.date) >= cutoff)
        .map((item) => [toDateStr(item.date), item]),
    )

    // Build a contiguous array of every day in the range
    const days: {
      date: string
      weight: number | null
      meal_count: number | null
    }[] = []
    const cursor = new Date(cutoff)
    cursor.setDate(cursor.getDate() + 1) // start day after cutoff (inclusive)
    while (cursor <= now) {
      const dateStr = cursor.toISOString().split('T')[0]
      const entry = byDate.get(dateStr)
      days.push({
        date: dateStr,
        weight: entry?.weight ?? null,
        meal_count: entry?.meal_count ?? null,
      })
      cursor.setDate(cursor.getDate() + 1)
    }

    return days
  }, [kpis, timeRange])

  const { weightMin, weightMax, mealMax } = React.useMemo(() => {
    const weightValues = filteredData
      .map((d) => d.weight)
      .filter((v): v is number => v !== null)
    const allWeightPoints = settings?.goal_weight
      ? [...weightValues, settings.goal_weight]
      : weightValues
    const weightMin = allWeightPoints.length
      ? Math.floor(Math.min(...allWeightPoints) - 3)
      : 40
    const weightMax = allWeightPoints.length
      ? Math.ceil(Math.max(...allWeightPoints) + 3)
      : 120

    const mealMax =
      Math.max(
        ...filteredData
          .map((d) => d.meal_count)
          .filter((v): v is number => v !== null),
        settings?.goal_daily_meals ?? 0,
        1,
      ) + 1

    return { weightMin, weightMax, mealMax }
  }, [filteredData, settings?.goal_weight, settings?.goal_daily_meals])

  return (
    <Card className='pt-0'>
      <CardHeader className='flex items-center gap-2 space-y-0 border-b py-5 sm:flex-row'>
        <div className='grid flex-1 gap-1'>
          <CardTitle>Weight & Nutrition</CardTitle>
          <CardDescription>
            Body weight and daily meals over time
          </CardDescription>
        </div>
        <Select value={timeRange} onValueChange={setTimeRange}>
          <SelectTrigger
            className='hidden w-[160px] rounded-lg sm:ml-auto sm:flex'
            aria-label='Select a value'
          >
            <SelectValue placeholder='Last 30 days' />
          </SelectTrigger>
          <SelectContent className='rounded-xl'>
            <SelectItem value='90d' className='rounded-lg'>
              Last 3 months
            </SelectItem>
            <SelectItem value='30d' className='rounded-lg'>
              Last 30 days
            </SelectItem>
            <SelectItem value='7d' className='rounded-lg'>
              Last 7 days
            </SelectItem>
          </SelectContent>
        </Select>
      </CardHeader>

      <CardContent className='px-2 pt-4 sm:px-6 sm:pt-6'>
        {filteredData.length === 0 ? (
          <div className='flex h-[250px] items-center justify-center text-sm text-muted-foreground'>
            No check-ins in this period.
          </div>
        ) : (
          <ChartContainer
            config={chartConfig}
            className='aspect-auto h-[250px] w-full'
          >
            <ComposedChart
              data={filteredData}
              margin={{ left: 8, right: 8, bottom: 20 }}
            >
              <defs>
                <linearGradient id='fillWeight' x1='0' y1='0' x2='0' y2='1'>
                  <stop
                    offset='5%'
                    stopColor='var(--color-weight)'
                    stopOpacity={0.3}
                  />
                  <stop
                    offset='95%'
                    stopColor='var(--color-weight)'
                    stopOpacity={0.0}
                  />
                </linearGradient>
              </defs>

              <CartesianGrid
                vertical={true}
                strokeDasharray='3 3'
                strokeOpacity={0.4}
              />

              <XAxis
                dataKey='date'
                tickLine={true}
                axisLine={false}
                tickMargin={8}
                minTickGap={32}
                tickFormatter={(value) =>
                  new Date(value).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                  })
                }
                label={{
                  value: 'Date',
                  position: 'insideBottom',
                  offset: -12,
                  style: {
                    fontSize: 11,
                    fill: 'var(--muted-foreground)',
                    fontWeight: 500,
                  },
                }}
              />

              {/* Left axis — weight */}
              <YAxis
                yAxisId='weight'
                domain={[weightMin, weightMax]}
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                tickFormatter={(v) => `${v}`}
                width={52}
                label={{
                  value: 'kg',
                  angle: -90,
                  position: 'insideLeft',
                  offset: 12,
                  style: {
                    fontSize: 11,
                    fill: 'var(--color-weight)',
                    fontWeight: 600,
                  },
                }}
              />

              {/* Right axis — meal count */}
              <YAxis
                yAxisId='meal_count'
                orientation='right'
                domain={[0, mealMax]}
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                allowDecimals={false}
                width={48}
                label={{
                  value: 'meals',
                  angle: 90,
                  position: 'insideRight',
                  offset: 12,
                  style: { fontSize: 11, fill: '#60a5fa', fontWeight: 600 },
                }}
              />

              {/* Goal reference lines */}
              {settings?.goal_weight && (
                <ReferenceLine
                  yAxisId='weight'
                  y={settings.goal_weight}
                  stroke='var(--color-weight)'
                  strokeDasharray='4 4'
                  strokeOpacity={1}
                  label={{
                    value: `Goal ${settings.goal_weight} kg`,
                    position: 'insideTopLeft',
                    fontSize: 11,
                    fill: 'var(--color-weight)',
                  }}
                />
              )}
              {settings?.goal_daily_meals && (
                <ReferenceLine
                  yAxisId='meal_count'
                  y={settings.goal_daily_meals}
                  stroke='#60a5fa'
                  strokeDasharray='4 4'
                  strokeOpacity={1}
                  label={{
                    value: `Goal ${settings.goal_daily_meals} meals`,
                    position: 'insideTopRight',
                    fontSize: 11,
                    fill: '#60a5fa',
                  }}
                />
              )}

              <ChartTooltip
                cursor={false}
                content={
                  <ChartTooltipContent
                    labelFormatter={(value) =>
                      new Date(value).toLocaleDateString('en-US', {
                        weekday: 'short',
                        month: 'short',
                        day: 'numeric',
                      })
                    }
                    indicator='dot'
                  />
                }
              />

              {/* Weight area */}
              <Area
                yAxisId='weight'
                dataKey='weight'
                type='monotone'
                connectNulls
                fill='url(#fillWeight)'
                stroke='var(--color-weight)'
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4 }}
              />

              {/* Meal count bars */}
              <Bar
                yAxisId='meal_count'
                dataKey='meal_count'
                fill='#60a5fa'
                fillOpacity={1}
                radius={[3, 3, 0, 0]}
                maxBarSize={24}
              />
            </ComposedChart>
          </ChartContainer>
        )}
      </CardContent>
    </Card>
  )
}
