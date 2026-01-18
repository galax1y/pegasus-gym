import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/new/exercise')({
  component: NewExercisePage,
})

function NewExercisePage() {
  return <div>Hello "/new/exercise"!</div>
}
