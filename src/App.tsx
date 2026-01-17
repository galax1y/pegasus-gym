import Database from '@tauri-apps/plugin-sql'

import { useEffect } from 'react'

import { Navbar } from './components/navbar'

import { Toaster } from '@/components/ui/sonner'

function App() {
  useEffect(() => {
    console.log('Load db')
    Database.load('sqlite:pegasus_gym.db')
  }, [])

  return (
    <div className='bg-background text-foreground min-h-screen'>
      <Navbar />
      <main className='relative flex flex-col'>
        <div className='container self-center bg-red-500'>
          <h1>Welcome to Tauri + React</h1>
        </div>
      </main>
      <Toaster />
    </div>
  )
}

export default App
