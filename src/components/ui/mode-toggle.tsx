import { MoonIcon, SunIcon } from '@radix-ui/react-icons'

import { Button } from '@/components/ui/button'
import { useTheme } from '@/components/ui/theme-provider'

export function ModeToggle() {
  const { theme, setTheme } = useTheme()

  return (
    <Button
      className='mr-4 aspect-square h-full'
      variant='ghost'
      size='icon-sm'
      onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
    >
      <SunIcon className='h-[1.2rem] w-[1.2rem] scale-0 rotate-90 transition-transform duration-500 ease-in-out dark:scale-100 dark:rotate-0' />
      <MoonIcon className='absolute h-[1.2rem] w-[1.2rem] rotate-0 transition-transform duration-500 ease-in-out dark:scale-0 dark:-rotate-90' />
      <span className='sr-only'>Change theme</span>
    </Button>
  )
}
