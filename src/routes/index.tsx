import { PlusIcon } from '@radix-ui/react-icons'
import { useQuery } from '@tanstack/react-query'
import { createFileRoute, Link } from '@tanstack/react-router'

import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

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
          <div className='border flex items-center justify-between'>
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
            </div>
          </div>

          <div className='grid lg:grid-cols-2'>
            <TabsContent className='p-6' value='workouts'>
              Workouts content
            </TabsContent>
            <TabsContent className='p-6' value='exercises'>
              Exercises content
            </TabsContent>

            <section className='p-6 space-y-6'>
              <pre className='border rounded-xl'>
                {isExercisesPending
                  ? 'Loading Exercises'
                  : JSON.stringify(exercises, null, 2)}
              </pre>
              <pre className='border rounded-xl'>
                {isWorkoutsPending
                  ? 'Loading Workouts'
                  : JSON.stringify(workouts, null, 2)}
              </pre>
            </section>
          </div>
        </div>
      </Tabs>
    </main>
  )
}
