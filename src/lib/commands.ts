import type { Command, CommandsData } from '@/lib/api/types'

// Flagged commands first. With no flag at all, the first command of each category stands in.
export function featuredCommands(data: CommandsData, max = 8): Command[] {
  const flagged = data.commands.filter((c) => c.is_featured)
  if (flagged.length > 0) return flagged.slice(0, max)
  const seen = new Set<string>()
  const firsts: Command[] = []
  for (const c of data.commands) {
    if (seen.has(c.category)) continue
    seen.add(c.category)
    firsts.push(c)
  }
  return firsts.slice(0, max)
}
