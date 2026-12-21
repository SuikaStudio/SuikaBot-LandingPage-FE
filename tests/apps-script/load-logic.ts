import fs from 'node:fs'
import path from 'node:path'
import vm from 'node:vm'

export interface Testimonial {
  id: string
  name: string
  label: string | null
  message: string
  created_at: string
}

export interface LogicApi {
  rowsToObjects(values: unknown[][] | undefined): Record<string, unknown>[]
  cellText(v: unknown): string
  toIso(v: unknown): string | null
  shortHash(s: string): string
  shortenName(raw: string): string
  buildTestimonials(v1Values: unknown[][], v2Values: unknown[][], limit?: number): Testimonial[]
}

// Results come from another realm: compare them after JSON.parse(JSON.stringify(x)).
export function loadLogic(): LogicApi {
  const source = fs.readFileSync(path.resolve(process.cwd(), 'apps-script/Logic.js'), 'utf8')
  const context = vm.createContext({})
  vm.runInContext(source, context)
  return context as unknown as LogicApi
}
