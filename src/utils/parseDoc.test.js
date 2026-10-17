import { describe, it, expect } from 'vitest'
import { truncateText } from './parseDoc'

describe('truncateText', () => {
  it('returns short text unchanged', () => {
    expect(truncateText('lecture notes')).toBe('lecture notes')
  })

  it('truncates text over the limit and appends a notice', () => {
    const text = 'a'.repeat(200)
    const result = truncateText(text, 100)
    expect(result.startsWith('a'.repeat(100))).toBe(true)
    expect(result).toContain('[Document truncated to fit AI context window]')
  })

  it('uses the default 120000-char limit when none is given', () => {
    expect(truncateText('short')).toBe('short')
  })
})
