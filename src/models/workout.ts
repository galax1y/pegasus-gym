// A workout is a collection of exercises.
// Usually targets certain muscles, but can also be a full-body workout.
type Workout = {
  id: number
  title: string
  description: string | null
}

export default Workout
