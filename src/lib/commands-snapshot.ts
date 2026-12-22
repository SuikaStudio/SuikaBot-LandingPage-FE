import snapshot from '@/data/commands.snapshot.json'
import { parseCommands } from './api/parse'
import type { CommandsData } from './api/types'

export function getSnapshot(): CommandsData {
  return parseCommands(snapshot)
}
