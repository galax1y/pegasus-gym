import Database from '@tauri-apps/plugin-sql'

export const db = await Database.load('sqlite:pegasus_gym.db')
