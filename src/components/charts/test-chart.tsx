'use client'

import {
  Area,
  AreaChart,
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
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart'

import CheckIn from '@/models/checkin'

export const description = 'An interactive area chart'

const chartData = [
  { date: '2024-04-01', desktop: 222, meal_count: 4 },
  { date: '2024-04-02', desktop: 97, meal_count: 4 },
  { date: '2024-04-03', desktop: 167, meal_count: 4 },
  { date: '2024-04-04', desktop: 242, meal_count: 4 },
  { date: '2024-04-05', desktop: 373, meal_count: 4 },
  { date: '2024-04-06', desktop: 301, meal_count: 4 },
  { date: '2024-04-07', desktop: 245, meal_count: 4 },
  { date: '2024-04-08', desktop: 409, meal_count: 4 },
  { date: '2024-04-09', desktop: 59, meal_count: 4 },
  { date: '2024-04-10', desktop: 261, meal_count: 4 },
  { date: '2024-04-11', desktop: 327, meal_count: 4 },
  { date: '2024-04-12', desktop: 292, meal_count: 4 },
  { date: '2024-04-13', desktop: 342, meal_count: 4 },
  { date: '2024-04-14', desktop: 137, meal_count: 4 },
  { date: '2024-04-15', desktop: 120, meal_count: 4 },
  { date: '2024-04-16', desktop: 138, meal_count: 4 },
  { date: '2024-04-17', desktop: 446, meal_count: 4 },
  { date: '2024-04-18', desktop: 364, meal_count: 4 },
  { date: '2024-04-19', desktop: 243, meal_count: 4 },
  { date: '2024-04-20', desktop: 89, meal_count: 4 },
  { date: '2024-04-21', desktop: 137, meal_count: 4 },
  { date: '2024-04-22', desktop: 224, meal_count: 4 },
  { date: '2024-04-23', desktop: 138, meal_count: 4 },
  { date: '2024-04-24', desktop: 387, meal_count: 4 },
  { date: '2024-04-25', desktop: 215, meal_count: 4 },
  { date: '2024-04-26', desktop: 75, meal_count: 4 },
  { date: '2024-04-27', desktop: 383, meal_count: 4 },
  { date: '2024-04-28', desktop: 122, meal_count: 4 },
  { date: '2024-04-29', desktop: 315, meal_count: 4 },
  { date: '2024-04-30', desktop: 454, meal_count: 4 },
  { date: '2024-05-01', desktop: 165, meal_count: 4 },
  { date: '2024-05-02', desktop: 293, meal_count: 4 },
  { date: '2024-05-03', desktop: 247, meal_count: 4 },
  { date: '2024-05-04', desktop: 385, meal_count: 4 },
  { date: '2024-05-05', desktop: 481, meal_count: 4 },
  { date: '2024-05-06', desktop: 498, meal_count: 4 },
  { date: '2024-05-07', desktop: 388, meal_count: 4 },
  { date: '2024-05-08', desktop: 149, meal_count: 4 },
  { date: '2024-05-09', desktop: 227, meal_count: 4 },
  { date: '2024-05-10', desktop: 293, meal_count: 4 },
  { date: '2024-05-11', desktop: 335, meal_count: 4 },
  { date: '2024-05-12', desktop: 197, meal_count: 4 },
  { date: '2024-05-13', desktop: 197, meal_count: 4 },
  { date: '2024-05-14', desktop: 448, meal_count: 4 },
  { date: '2024-05-15', desktop: 473, meal_count: 4 },
  { date: '2024-05-16', desktop: 338, meal_count: 4 },
  { date: '2024-05-17', desktop: 499, meal_count: 4 },
  { date: '2024-05-18', desktop: 315, meal_count: 4 },
  { date: '2024-05-19', desktop: 235, meal_count: 4 },
  { date: '2024-05-20', desktop: 177, meal_count: 4 },
  { date: '2024-05-21', desktop: 82, meal_count: 4 },
  { date: '2024-05-22', desktop: 81, meal_count: 4 },
  { date: '2024-05-23', desktop: 252, meal_count: 4 },
  { date: '2024-05-24', desktop: 294, meal_count: 4 },
  { date: '2024-05-25', desktop: 201, meal_count: 4 },
  { date: '2024-05-26', desktop: 213, meal_count: 4 },
  { date: '2024-05-27', desktop: 420, meal_count: 4 },
  { date: '2024-05-28', desktop: 233, meal_count: 4 },
  { date: '2024-05-29', desktop: 78, meal_count: 4 },
  { date: '2024-05-30', desktop: 340, meal_count: 4 },
  { date: '2024-05-31', desktop: 178, meal_count: 4 },
  { date: '2024-06-01', desktop: 178, meal_count: 4 },
  { date: '2024-06-02', desktop: 470, meal_count: 4 },
  { date: '2024-06-03', desktop: 103, meal_count: 4 },
  { date: '2024-06-04', desktop: 439, meal_count: 4 },
  { date: '2024-06-05', desktop: 88, meal_count: 4 },
  { date: '2024-06-06', desktop: 294, meal_count: 4 },
  { date: '2024-06-07', desktop: 323, meal_count: 4 },
  { date: '2024-06-08', desktop: 385, meal_count: 4 },
  { date: '2024-06-09', desktop: 438, meal_count: 4 },
  { date: '2024-06-10', desktop: 155, meal_count: 4 },
  { date: '2024-06-11', desktop: 92, meal_count: 4 },
  { date: '2024-06-12', desktop: 492, meal_count: 4 },
  { date: '2024-06-13', desktop: 81, meal_count: 4 },
  { date: '2024-06-14', desktop: 426, meal_count: 4 },
  { date: '2024-06-15', desktop: 307, meal_count: 4 },
  { date: '2024-06-16', desktop: 371, meal_count: 4 },
  { date: '2024-06-17', desktop: 475, meal_count: 4 },
  { date: '2024-06-18', desktop: 107, meal_count: 4 },
  { date: '2024-06-19', desktop: 341, meal_count: 4 },
  { date: '2024-06-20', desktop: 408, meal_count: 4 },
  { date: '2024-06-21', desktop: 169, meal_count: 4 },
  { date: '2024-06-22', desktop: 317, meal_count: 4 },
  { date: '2024-06-23', desktop: 480, meal_count: 4 },
  { date: '2024-06-24', desktop: 132, meal_count: 4 },
  { date: '2024-06-25', desktop: 141, meal_count: 4 },
  { date: '2024-06-26', desktop: 434, meal_count: 4 },
  { date: '2024-06-27', desktop: 448, meal_count: 4 },
  { date: '2024-06-28', desktop: 149, meal_count: 4 },
  { date: '2024-06-29', desktop: 103, meal_count: 4 },
  { date: '2024-06-30', desktop: 446, meal_count: 4 },
]

const chartConfig = {
  visitors: {
    label: 'Visitors',
  },
  desktop: {
    label: 'Desktop',
    color: 'var(--chart-1)',
  },
} satisfies ChartConfig

interface TemporalChartProps {
  kpis: CheckIn[]
}

export function ChartAreaInteractive({ kpis }: TemporalChartProps) {
  const [timeRange, setTimeRange] = React.useState('90d')

  console.log('Temporal Kpis', kpis)

  const filteredData = chartData.filter((item) => {
    const date = new Date(item.date)
    const referenceDate = new Date('2024-06-30')
    let daysToSubtract = 90
    if (timeRange === '30d') {
      daysToSubtract = 30
    } else if (timeRange === '7d') {
      daysToSubtract = 7
    }
    const startDate = new Date(referenceDate)
    startDate.setDate(startDate.getDate() - daysToSubtract)
    return date >= startDate
  })

  return (
    <Card className='pt-0'>
      <CardHeader className='flex items-center gap-2 space-y-0 border-b py-5 sm:flex-row'>
        <div className='grid flex-1 gap-1'>
          <CardTitle>Area Chart - Interactive</CardTitle>
          <CardDescription>
            Showing total visitors for the last 3 months
          </CardDescription>
        </div>
        <Select value={timeRange} onValueChange={setTimeRange}>
          <SelectTrigger
            className='hidden w-[160px] rounded-lg sm:ml-auto sm:flex'
            aria-label='Select a value'
          >
            <SelectValue placeholder='Last 3 months' />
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
        <ChartContainer
          config={chartConfig}
          className='aspect-auto h-[250px] w-full'
        >
          <ComposedChart data={filteredData}>
            <defs>
              <linearGradient id='fillDesktop' x1='0' y1='0' x2='0' y2='1'>
                <stop
                  offset='5%'
                  stopColor='var(--color-desktop)'
                  stopOpacity={0.8}
                />
                <stop
                  offset='95%'
                  stopColor='var(--color-desktop)'
                  stopOpacity={0.1}
                />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={true} />
            <XAxis
              dataKey='date'
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              minTickGap={32}
              tickFormatter={(value) => {
                const date = new Date(value)
                return date.toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                })
              }}
            />
            <YAxis yAxisId='desktop' domain={[68, 'auto']} label={'Weight'} />
            <YAxis
              orientation='right'
              yAxisId='meal_count'
              label={'Meal count'}
              domain={[68, 'auto']}
            />
            <ReferenceLine
              yAxisId='desktop'
              y={250}
              stroke='red'
              strokeDasharray={'4 4'}
            />

            <ChartTooltip
              cursor={false}
              content={
                <ChartTooltipContent
                  labelFormatter={(value) => {
                    return new Date(value).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                    })
                  }}
                  indicator='dot'
                />
              }
            />

            <Area
              yAxisId='desktop'
              dataKey='desktop'
              type='natural'
              fill='url(#fillDesktop)'
              stroke='var(--color-desktop)'
            />
            <Bar
              yAxisId='meal_count'
              dataKey='meal_count'
              barSize={20}
              fill='#413ea0'
            />
            <ChartLegend content={<ChartLegendContent />} />
          </ComposedChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
