import { Dialog, DialogContent, DialogTrigger } from '../ui/dialog'
import { RegisterSessionForm } from '../forms/register-session-form'

export function RegisterSessionModal() {
  return (
    <Dialog>
      <DialogTrigger>New session</DialogTrigger>
      <DialogContent className='min-w-5xl max-h-3/4 overflow-scroll'>
        <RegisterSessionForm />
      </DialogContent>
    </Dialog>
  )
}
