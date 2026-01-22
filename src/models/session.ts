// A session is a workout that was performed at a certain date
type Session = {
  id: number
  workout_id: number
  performed_at: Date
  notes: string | null
}

export default Session
