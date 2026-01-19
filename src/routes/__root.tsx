import { Outlet, createRootRoute } from '@tanstack/react-router'
import { TanStackRouterDevtools } from '@tanstack/react-router-devtools'

import { Navbar } from '@/components/navbar'
import { Toaster } from '@/components/ui/sonner'

export const Route = createRootRoute({
  component: RootComponent,
})

function RootComponent() {
  return (
    <>
      <Navbar />
      <div className='bg-background text-foreground min-h-screen flex flex-col'>
        <Outlet />
      </div>
      <Toaster theme='dark' richColors position='bottom-center' />
      <TanStackRouterDevtools />
    </>
  )
}
