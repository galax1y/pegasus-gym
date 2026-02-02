import { RefreshCwIcon } from 'lucide-react'
import { Link } from '@tanstack/react-router'
import { getCurrentWindow } from '@tauri-apps/api/window'
import {
  Cross1Icon,
  GearIcon,
  MinusIcon,
  SquareIcon,
} from '@radix-ui/react-icons'

import { Button } from '@/components/ui/button'
import { ModeToggle } from '@/components/ui/mode-toggle'

import { queryClient } from '@/lib/query-client'

export function Navbar() {
  const appWindow = getCurrentWindow()

  const handleFullRefresh = () => {
    queryClient.invalidateQueries()
    window.location.reload()
  }

  return (
    <nav className='relative w-full border-b shadow-sm backdrop-blur'>
      <div
        data-tauri-drag-region
        className='flex h-full items-center justify-between'
      >
        <Link to='/'>
          <img
            className='border-primary/40 outline-primary/20 ring-primary/10 ml-2 h-6 w-6 rounded-full border-2 ring-2 outline-2 hover:scale-110 transition-transform'
            src='/favicon.ico'
          />
        </Link>

        <div className='text-foreground flex items-center'>
          <div className='flex items-center gap-1 mr-4'>
            <Button variant='ghost' size='icon-sm' onClick={handleFullRefresh}>
              <RefreshCwIcon />
            </Button>

            <Link to='/settings'>
              <Button variant='ghost' size='icon-sm'>
                <GearIcon />
              </Button>
            </Link>

            <ModeToggle />
          </div>

          <Button
            className='group bg-accent text-foreground hover:bg-card rounded-none transition-colors'
            onClick={() => appWindow.minimize()}
          >
            <MinusIcon className='group-hover:opacity-100' />
          </Button>

          <Button
            className='group bg-accent text-foreground hover:bg-card rounded-none transition-colors'
            onClick={() => appWindow.toggleMaximize()}
          >
            <SquareIcon className='opacity-70 group-hover:opacity-100' />
          </Button>

          <Button
            className='group bg-accent text-foreground hover:bg-destructive hover:text-destructive-foreground rounded-none transition-colors'
            onClick={() => appWindow.close()}
          >
            <Cross1Icon className='opacity-70 group-hover:opacity-100' />
          </Button>
        </div>
      </div>
    </nav>
  )
}
