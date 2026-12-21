export type Bot = { name: string; status: boolean; reason: string | null; bot_id: string; created_at: string; version?: string }

export type BotList = { list: Bot[]; active: Bot | null; version: string | null }
export type Identities = { total: number; personal: number; group: number }
export type Testimonial = { id: string; name: string; label: string | null; message: string; created_at: string }
// avatar_url: WhatsApp profile photo link from the backend, if it has one. Absent or broken links fall back to a placeholder.
export type TraktirEntry = { rank: number; name: string; total_amount: number; count: number; avatar_url?: string | null }
export type Traktir = { updated_at: string | null; items: TraktirEntry[] }
export type CommandOption = { flag: string; description: string | null }
export type CommandMode = { title: string; usage: string; how: string }
export type Command = {
  name: string
  aliases: string[]
  category: string
  title: string | null
  description: string | null
  modes: CommandMode[]
  options: CommandOption[]
  examples: string[]
  limits: string[]
  platforms: string[]
  scope: ('private' | 'group')[]
  is_new: boolean
  is_featured: boolean
}
export type CommandCategory = { id: string; name: string; description: string | null }
export type CommandsData = { updated_at: string | null; categories: CommandCategory[]; commands: Command[] }
export type SiteData = { published_at: string | null; testimonials: Testimonial[]; traktir: Traktir }
