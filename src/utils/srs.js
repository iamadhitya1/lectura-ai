// ── SM-2 Spaced Repetition Algorithm ─────────────────────────────────────────
// q = quality rating:
//   0 = Again  (complete fail — reset)
//   3 = Hard   (correct but difficult)
//   4 = Good   (correct after some thought)
//   5 = Easy   (perfect recall)

const MIN_EASINESS = 1.3;

/**
 * Compute next SRS state for a card given a quality rating.
 * @param {Object} card  — current SRS state { interval, repetition, efactor }
 * @param {number} q     — quality rating 0–5
 * @returns {Object}     — updated SRS state + nextReview timestamp
 */
export function sm2(card, q) {
  let { interval = 1, repetition = 0, efactor = 2.5 } = card;

  if (q < 3) {
    // Failed — reset
    repetition = 0;
    interval   = 1;
  } else {
    if (repetition === 0)      interval = 1;
    else if (repetition === 1) interval = 6;
    else                       interval = Math.round(interval * efactor);
    repetition += 1;
  }

  // Update ease factor (clamped to minimum 1.3)
  efactor = Math.max(
    MIN_EASINESS,
    efactor + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02))
  );

  // Schedule next review at midnight on the due day (so it shows up all day)
  const nextReview = todayMidnight() + interval * 86400000;

  return { interval, repetition, efactor, nextReview };
}

// ── Helpers ───────────────────────────────────────────────────────────────────

/** Midnight (00:00:00) timestamp for today's date */
export function todayMidnight() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

/** Simple non-cryptographic hash of card fronts → short alphanumeric deck ID */
export function hashCards(cards) {
  const str = cards.map(c => c.front).join('|');
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (Math.imul(31, h) + str.charCodeAt(i)) | 0;
  }
  return Math.abs(h).toString(36);
}

// ── localStorage I/O ──────────────────────────────────────────────────────────

const prefix = 'lectura_srs_';

/**
 * Load persisted SRS data for a deck.
 * Returns a map: { [cardFront]: { interval, repetition, efactor, nextReview } }
 */
export function loadDeck(deckId) {
  try {
    const raw = localStorage.getItem(prefix + deckId);
    return raw ? JSON.parse(raw) : {};
  } catch { return {}; }
}

/** Persist SRS data for a deck */
export function saveDeck(deckId, data) {
  localStorage.setItem(prefix + deckId, JSON.stringify(data));
}
