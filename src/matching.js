import { dimensions } from './data'

/** Soft priors so ranking isn’t empty noise before the user answers cards. */
export const DEFAULT_USER_PROFILE = {
  communication: 'balanced',
  responsiveness: 'balanced',
  lifestyle: 'flexible',
  humor: 'neutral',
  socialEnergy: 'balanced',
  music: 'neutral',
}

const SIMILAR = {
  'dry-humor': ['sarcasm', 'memes'],
  sarcasm: ['dry-humor', 'memes'],
  memes: ['sarcasm', 'dry-humor'],

  'night-owl': ['flexible'],
  flexible: ['night-owl', 'planner', 'spontaneous', 'thoughtful-gifts'],
  planner: ['flexible', 'spontaneous'],
  spontaneous: ['flexible', 'planner'],

  'consistent-texter': ['fast-replies'],
  'fast-replies': ['consistent-texter', 'direct'],
  direct: ['fast-replies', 'consistent-texter'],

  'r-and-b': ['pop', 'rap'],
  indie: ['pop'],
  rap: ['r-and-b', 'pop'],

  'thoughtful-gifts': ['big-gestures'],
  'big-gestures': ['thoughtful-gifts'],

  balanced: ['fast-replies', 'consistent-texter', 'direct'],
  neutral: ['dry-humor', 'sarcasm', 'memes', 'r-and-b', 'rap', 'pop'],
}

function compare(a, b) {
  if (!a || !b) return 'missing'
  if (a === b) return 'exact'
  if ((SIMILAR[a] || []).includes(b)) return 'partial'
  return 'mismatch'
}

/** Human-readable “why this match” lines (demo credibility). */
function alignmentDriver(dim, result, userToken, candToken) {
  if (result === 'missing' || result === 'mismatch') return null

  if (dim === 'responsiveness') {
    if (
      (userToken === 'fast-replies' && candToken === 'fast-replies') ||
      (result === 'partial' && (userToken === 'fast-replies' || candToken === 'fast-replies'))
    ) {
      return 'You both run toward fast, responsive texting — fewer “where did you go?” moments early on.'
    }
    if (result === 'exact' || result === 'partial') {
      return 'Reply cadence and texting expectations are in a compatible range.'
    }
  }

  if (dim === 'communication') {
    if (result === 'exact' || result === 'partial') {
      return 'Communication style (depth vs casual) lines up enough for early dating.'
    }
  }

  if (dim === 'lifestyle' && (result === 'exact' || result === 'partial')) {
    return 'You’re aligned on how planned vs spontaneous dates should feel.'
  }

  if (dim === 'socialEnergy' && (result === 'exact' || result === 'partial')) {
    return 'Social battery and how often you like to connect are in a compatible range.'
  }

  if (dim === 'music' && (result === 'exact' || result === 'partial')) {
    return 'Music / vibe overlap — easy shared playlists and low-stakes “what are you listening to?” energy.'
  }

  if (dim === 'humor' && (result === 'exact' || result === 'partial')) {
    return 'Humor lands in the same neighborhood — less forced laughing, more natural banter.'
  }

  return null
}

function pushUnique(arr, item) {
  if (!arr.includes(item)) arr.push(item)
  return arr
}

/**
 * @param {Record<string, string | null>} profile — merged priors + card answers
 * @param {object} candidate — mock match with traits
 * @param {{ soft?: Record<string, string[]>, hard?: Record<string, string[]> }} [rejected] — A/B non-choices vs strong pass
 */
export function scoreMatch(profile, candidate, rejected = {}) {
  let score = 0
  const reasons = []
  const rawSignals = []
  let friction = null

  for (const dim of dimensions) {
    const user = profile[dim]
    const cand = candidate.traits[dim]

    const result = compare(user, cand)

    rawSignals.push({
      dim,
      result,
      user: user,
      candidate: cand,
    })

    if (result === 'exact') {
      score += 3
      const line = alignmentDriver(dim, result, user, cand)
      if (line) pushUnique(reasons, line)
    } else if (result === 'partial') {
      score += 1
      const line = alignmentDriver(dim, result, user, cand)
      if (line && reasons.length < 3) pushUnique(reasons, line)
    } else if (result === 'mismatch') {
      score -= 2
      if (!friction) friction = `${dim} mismatch`
    }

    const soft = rejected.soft?.[dim] || []
    const hard = rejected.hard?.[dim] || []

    if (soft.includes(cand)) {
      score -= 1
    }

    if (hard.includes(cand)) {
      score -= 3
      if (!friction) {
        friction = `We're avoiding patterns you strongly skipped before`
      }
    }
  }

  const normalized =
    ((score + dimensions.length * 3) / (dimensions.length * 6)) * 100

  return {
    score: Math.max(0, Math.min(100, Math.round(normalized))),
    explanation: {
      drivers: reasons.length
        ? reasons.slice(0, 3)
        : ['Strong baseline compatibility from your profile'],
      frictionRisk: friction || 'Low friction',
      starter: `Ask them: "what's your ideal campus day?"`,
      signals: rawSignals,
    },
  }
}

/** Summary rows — merged profile from priors + explicit card picks. */
export function inferProfileSummary(profile, answeredKeys) {
  return dimensions.map((dim) => {
    const v = profile[dim]
    const fromCard = answeredKeys.includes(dim)
    return {
      label: dim,
      value: v ?? '—',
      note: fromCard
        ? 'Locked in from your A/B picks.'
        : 'Default prior until you answer a card for this axis.',
    }
  })
}

/**
 * One-line date invite copy from profile hints (MVP, no LLM).
 */
export function buildDatePlan(candidate) {
  if (!candidate) return ''
  const bio = (candidate.bio || '').toLowerCase()

  if (bio.includes('matcha')) {
    return 'Matcha at a campus café + sunset walk'
  }

  if (bio.includes('gym')) {
    return 'Morning coffee + short campus walk'
  }

  if (bio.includes('music') || bio.includes('dj')) {
    return 'Casual hangout + music spot or chill playlist session'
  }

  return 'Coffee + walk around campus'
}
