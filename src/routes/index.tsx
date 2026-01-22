import { useQuery } from '@tanstack/react-query'
import { createFileRoute, Link } from '@tanstack/react-router'

import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { RegisterSessionModal } from '@/components/modals/register-session-modal'

import { fetchWorkoutsOptions } from '@/data/queries/fetch-workouts'
import { fetchExercisesOptions } from '@/data/queries/fetch-exercises'

export const Route = createFileRoute('/')({
  component: App,
})

function App() {
  const { data: exercises, isPending: isExercisesPending } = useQuery(
    fetchExercisesOptions,
  )
  const { data: workouts, isPending: isWorkoutsPending } =
    useQuery(fetchWorkoutsOptions)

  return (
    <main className='relative flex flex-col flex-1'>
      <Tabs defaultValue='workouts' className='flex-1'>
        <div className='container self-center my-6'>
          <div className='flex items-center justify-between'>
            <TabsList>
              <TabsTrigger value='workouts'>Workouts</TabsTrigger>
              <TabsTrigger value='exercises'>Exercises</TabsTrigger>
            </TabsList>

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

          <Separator className='mt-3' />

          <div className='grid lg:grid-cols-2 py-3'>
            <TabsContent value='workouts'>Workouts content</TabsContent>
            <TabsContent value='exercises'>Exercises content</TabsContent>

            <section className='space-y-6'>
              <Card>
                <pre className='rounded-xl'>
                  {isExercisesPending
                    ? 'Loading Exercises'
                    : JSON.stringify(exercises, null, 2)}
                </pre>
              </Card>
              <Card>
                <pre className='rounded-xl'>
                  {isWorkoutsPending
                    ? 'Loading Workouts'
                    : JSON.stringify(workouts, null, 2)}
                </pre>
              </Card>
            </section>
          </div>
        </div>
      </Tabs>
    </main>
  )
}
