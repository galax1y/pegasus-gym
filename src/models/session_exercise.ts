type SessionExercise = {
  id: number
  session_id: number
  exercise_id: number

  // Exercise details for that session
  position: number | null
  weight: number | null
  sets: number | null
  reps: number | null
  duration_minutes: number | null
}

export default SessionExercise
