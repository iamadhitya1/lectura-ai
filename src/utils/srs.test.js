import { describe, it, expect } from 'vitest'
import { sm2, hashCards } from './srs'

describe('sm2 (SM-2 spaced repetition)', () => {
  it('resets repetition and interval to 1 on a failed recall (q < 3)', () => {
    const card = { interval: 10, repetition: 4, efactor: 2.5 }
    const result = sm2(card, 0)
    expect(result.repetition).toBe(0)
    expect(result.interval).toBe(1)
  })

  it('schedules a first successful review 1 day out', () => {
    const card = { interval: 1, repetition: 0, efactor: 2.5 }
    const result = sm2(card, 4)
    expect(result.interval).toBe(1)
    expect(result.repetition).toBe(1)
  })

  it('schedules a second successful review 6 days out', () => {
    const card = { interval: 1, repetition: 1, efactor: 2.5 }
    const result = sm2(card, 4)
    expect(result.interval).toBe(6)
    expect(result.repetition).toBe(2)
  })

  it('grows the interval by the ease factor after the second review', () => {
    const card = { interval: 6, repetition: 2, efactor: 2.5 }
    const result = sm2(card, 4)
    expect(result.interval).toBe(Math.round(6 * 2.5)) // 15
    expect(result.repetition).toBe(3)
  })

  it('increases ease factor for an easy (q=5) recall', () => {
    const card = { interval: 6, repetition: 2, efactor: 2.5 }
    const result = sm2(card, 5)
    expect(result.efactor).toBeGreaterThan(2.5)
  })

  it('decreases ease factor for a hard (q=3) recall', () => {
    const card = { interval: 6, repetition: 2, efactor: 2.5 }
    const result = sm2(card, 3)
    expect(result.efactor).toBeLessThan(2.5)
  })

  it('never lets the ease factor drop below the 1.3 floor', () => {
    const card = { interval: 6, repetition: 2, efactor: 1.31 }
    const result = sm2(card, 3)
    expect(result.efactor).toBeGreaterThanOrEqual(1.3)
  })

  it('schedules nextReview in the future relative to today', () => {
    const card = { interval: 1, repetition: 0, efactor: 2.5 }
    const result = sm2(card, 4)
    expect(result.nextReview).toBeGreaterThan(Date.now())
  })

  it('defaults missing card fields to a fresh card', () => {
    const result = sm2({}, 4)
    expect(result.interval).toBe(1)
    expect(result.repetition).toBe(1)
  })
})

describe('hashCards', () => {
  it('produces the same hash for the same deck contents', () => {
    const cards = [{ front: 'What is a closure?' }, { front: 'What is a promise?' }]
    expect(hashCards(cards)).toBe(hashCards(cards))
  })

  it('produces different hashes for different deck contents', () => {
    const a = [{ front: 'Question A' }]
    const b = [{ front: 'Question B' }]
    expect(hashCards(a)).not.toBe(hashCards(b))
  })

  it('is sensitive to card order', () => {
    const a = [{ front: 'First' }, { front: 'Second' }]
    const b = [{ front: 'Second' }, { front: 'First' }]
    expect(hashCards(a)).not.toBe(hashCards(b))
  })

  it('returns a non-empty alphanumeric string', () => {
    const hash = hashCards([{ front: 'x' }])
    expect(hash).toMatch(/^[0-9a-z]+$/)
  })

  it('handles an empty deck without throwing', () => {
    expect(() => hashCards([])).not.toThrow()
  })
})
