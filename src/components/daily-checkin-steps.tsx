import { useState } from 'react'

import { Field } from './ui/field'
import { Progress } from './ui/progress'

import CheckIn from '@/models/checkin'
import Settings from '@/models/settings'

interface DailyCheckInStepsProps {
  checkin: CheckIn | null
  settings: Settings
}

export function DailyCheckInSteps({ checkin }: DailyCheckInStepsProps) {
  const [progress, setProgress] = useState<number>(0)

  return (
    <Field>
      <Progress />
    </Field>
  )
}
