import { describe, expect, it, vi } from 'vitest'

vi.mock('../src/server/db.js', () => ({ prisma: {} }))
const { categoryName } = await import('../src/server/categories.js')

describe('categoryName', () => {
  it('tidies spaces and accepts shop-style names', () => {
    expect(categoryName.parse('  Frozen   Foods ')).toBe('Frozen Foods')
    expect(categoryName.parse("Baby & Kids' Care")).toBe("Baby & Kids' Care")
  })
  it('rejects too short, too long and odd characters', () => {
    expect(categoryName.safeParse('x').success).toBe(false)
    expect(categoryName.safeParse('y'.repeat(41)).success).toBe(false)
    expect(categoryName.safeParse('<script>').success).toBe(false)
  })
})
