import { useCallback, useEffect, useMemo, useState } from 'react'
import { dimensions, mockMatches, researchCards, vibeCards } from './data'
import {
  buildDatePlan,
  DEFAULT_USER_PROFILE,
  inferProfileSummary,
  scoreMatch,
} from './matching'

const PICK_ANIMATION_MS = 220

function emptyRejectedTraits() {
  return dimensions.reduce((acc, d) => {
    acc[d] = []
    return acc
  }, {})
}

export default function App() {
  const [step, setStep] = useState('research')
  const [researchIndex, setResearchIndex] = useState(0)
  const [vibeIndex, setVibeIndex] = useState(0)
  const [pickSide, setPickSide] = useState(null)
  const [debugMode, setDebugMode] = useState(false)

  const [cardAnswers, setCardAnswers] = useState({})
  const [softRejectedTraits, setSoftRejectedTraits] = useState(() => emptyRejectedTraits())
  const [hardRejectedTraits, setHardRejectedTraits] = useState(() => emptyRejectedTraits())
  const [toast, setToast] = useState(null)

  const [currentMatchIndex, setCurrentMatchIndex] = useState(0)
  const [skippedMatchIds, setSkippedMatchIds] = useState([])
  const [dateAccepted, setDateAccepted] = useState(false)
  const [lockedMatch, setLockedMatch] = useState(null)

  const activeCards = step === 'research' ? researchCards : vibeCards
  const activeIndex = step === 'research' ? researchIndex : vibeIndex
  const currentCard = activeCards[activeIndex] || null

  const profile = useMemo(
    () => ({ ...DEFAULT_USER_PROFILE, ...cardAnswers }),
    [cardAnswers]
  )

  const answeredKeys = useMemo(() => Object.keys(cardAnswers), [cardAnswers])

  const summary = useMemo(
    () => inferProfileSummary(profile, answeredKeys),
    [profile, answeredKeys]
  )

  const matchPool = useMemo(
    () => mockMatches.filter((m) => !skippedMatchIds.includes(m.id)),
    [skippedMatchIds]
  )

  const rankedMatches = useMemo(
    () =>
      matchPool
        .map((candidate) => {
          const result = scoreMatch(profile, candidate, {
            soft: softRejectedTraits,
            hard: hardRejectedTraits,
          })
          return { ...candidate, ...result }
        })
        .sort((a, b) => b.score - a.score),
    [matchPool, profile, softRejectedTraits, hardRejectedTraits]
  )

  const currentMatch = rankedMatches[currentMatchIndex]
  const displayMatch = dateAccepted && lockedMatch ? lockedMatch : currentMatch

  const showToast = useCallback((message) => {
    setToast(message)
  }, [])

  useEffect(() => {
    if (!toast) return undefined
    const t = window.setTimeout(() => setToast(null), 2600)
    return () => window.clearTimeout(t)
  }, [toast])

  function goToNextCard() {
    if (step === 'research') {
      if (researchIndex >= researchCards.length - 1) {
        setStep('vibes')
        return
      }
      setResearchIndex((prev) => prev + 1)
      return
    }

    if (vibeIndex >= vibeCards.length - 1) {
      setStep('matches')
      return
    }

    setVibeIndex((prev) => prev + 1)
  }

  function handleABPick(side) {
    if (!currentCard) return
    const chosen = side === 'a' ? currentCard.optionA : currentCard.optionB
    const other = side === 'a' ? currentCard.optionB : currentCard.optionA
    const dim = currentCard.dimension

    setCardAnswers((prev) => ({ ...prev, [dim]: chosen.value }))

    setSoftRejectedTraits((prev) => {
      const next = { ...prev }
      const list = [...(next[dim] || [])]
      if (!list.includes(other.value)) list.push(other.value)
      next[dim] = list
      return next
    })

    showToast(`Saved: ${currentCard.category} → ${chosen.label}`)

    setPickSide(side)
    window.setTimeout(() => {
      setPickSide(null)
      goToNextCard()
    }, PICK_ANIMATION_MS)
  }

  function rejectTraitsFromMatch(match) {
    if (!match?.traits) return
    setHardRejectedTraits((prev) => {
      const next = { ...prev }
      for (const dim of dimensions) {
        const t = match.traits[dim]
        if (!t) continue
        const list = [...(next[dim] || [])]
        if (!list.includes(t)) list.push(t)
        next[dim] = list
      }
      return next
    })
  }

  function handleRestart() {
    setStep('research')
    setResearchIndex(0)
    setVibeIndex(0)
    setPickSide(null)
    setCurrentMatchIndex(0)
    setSkippedMatchIds([])
    setDateAccepted(false)
    setLockedMatch(null)
    setCardAnswers({})
    setSoftRejectedTraits(emptyRejectedTraits())
    setHardRejectedTraits(emptyRejectedTraits())
    setToast(null)
  }

  const abCardClass =
    pickSide === 'a' ? 'ab-nudge-a' : pickSide === 'b' ? 'ab-nudge-b' : ''

  return (
    <main className="app-shell">
      {toast && (
        <div className="toast" role="status">
          {toast}
        </div>
      )}

      <header className="top-banner">
        <p className="eyebrow">Ditto MVP · Match Maker</p>
        <h1>Quick signals → one curated date invite</h1>

        <button
          type="button"
          className="ghost debug-toggle"
          onClick={() => setDebugMode((prev) => !prev)}
        >
          {debugMode ? 'Hide debug mode' : 'Show debug mode'}
        </button>
      </header>

      {(step === 'research' || step === 'vibes') && currentCard && (
        <section className="card-stage">
          <p className="stage-label">
            {step === 'research' ? 'Quick vibe discovery' : 'Preference signals'}{' '}
            {activeIndex + 1}/{activeCards.length}
          </p>

          <article className={`ab-card ${abCardClass}`}>
            <span className="pill">{currentCard.category}</span>
            <h2 className="ab-prompt">{currentCard.prompt}</h2>

            <div className="ab-split" role="group" aria-label="Choose A or B">
              <button
                type="button"
                className="ab-side ab-side-a"
                onClick={() => handleABPick('a')}
              >
                <span className="ab-letter">A</span>
                <span className="ab-label">{currentCard.optionA.label}</span>
                <span className="ab-hint">Tap</span>
              </button>
              <button
                type="button"
                className="ab-side ab-side-b"
                onClick={() => handleABPick('b')}
              >
                <span className="ab-letter">B</span>
                <span className="ab-label">{currentCard.optionB.label}</span>
                <span className="ab-hint">Tap</span>
              </button>
            </div>
          </article>
        </section>
      )}

      {step === 'matches' && (
        <section className="results-stage">
          <div className="results-header">
            <div>
              <p className="curated-eyebrow">Your curated match</p>
              <h2>One person, one plan</h2>
              <p className="curated-sub">
                Ranked from your profile + gentle “steer away” signals when you skip an option or pass
                on someone.
              </p>
            </div>
            <button type="button" className="ghost" onClick={() => setStep('summary')}>
              View profile
            </button>
          </div>

          {!currentMatch && (
            <article className="match-card curated-card empty-pool">
              <p>No more matches in this MVP pool. Restart to try again.</p>
              <div className="actions-row">
                <button type="button" className="primary" onClick={handleRestart}>
                  Start over
                </button>
              </div>
            </article>
          )}

          {(currentMatch || (dateAccepted && lockedMatch)) && (
            <article className="match-card curated-card">
              {!dateAccepted && (
                <p className="eyebrow match-pick-eyebrow">We found one strong match for you</p>
              )}

              <div className="profile-row curated-profile-row">
                <img src={displayMatch.image} alt={displayMatch.name} />
                <div>
                  <h3>
                    {displayMatch.name}, {displayMatch.age}
                  </h3>
                  <p>{displayMatch.bio}</p>
                </div>
                <div className="score-pill" title="Compatibility score (relative)">
                  {displayMatch.score} fit score
                </div>
              </div>

              <div className="explanation-block why-match">
                <p className="explanation-title">What influenced this match</p>
                <ul className="explanation-list">
                  {displayMatch.explanation.drivers.map((d, i) => (
                    <li key={i}>{d}</li>
                  ))}
                </ul>
                <p className="friction">Potential mismatch: {displayMatch.explanation.frictionRisk}</p>
                <p className="starter">{displayMatch.explanation.starter}</p>
              </div>

              <div className="date-plan date-idea-block">
                <h4>Date idea + set it</h4>
                <p>{buildDatePlan(displayMatch)}</p>
                <p className="date-plan-sub">Time + vibe + activity — scheduler mocked in this MVP.</p>
              </div>

              {!dateAccepted && (
                <div className="actions-row curated-actions">
                  <button
                    type="button"
                    className="secondary"
                    onClick={() => {
                      rejectTraitsFromMatch(currentMatch)
                      setSkippedMatchIds((prev) => [...prev, currentMatch.id])
                      setCurrentMatchIndex(0)
                      showToast('Got it — we’ll steer away from similar patterns next.')
                    }}
                  >
                    Not my vibe
                  </button>

                  <button
                    type="button"
                    className="primary"
                    onClick={() => {
                      setLockedMatch({ ...currentMatch })
                      setDateAccepted(true)
                      setStep('accepted')
                    }}
                  >
                    I’d go on this date
                  </button>
                </div>
              )}
            </article>
          )}
        </section>
      )}

      {step === 'accepted' && lockedMatch && (
        <section className="summary-stage date-accepted-stage">
          <h2>Date confirmed</h2>

          <article className="match-card curated-card">
            <div className="profile-row curated-profile-row">
              <img src={lockedMatch.image} alt={lockedMatch.name} />
              <div>
                <h3>
                  {lockedMatch.name}, {lockedMatch.age}
                </h3>
                <p>{lockedMatch.bio}</p>
              </div>
            </div>
          </article>

          <p className="accepted-copy">
            Ditto would now text both of you a match poster, collect your availability, and schedule
            your date.
          </p>

          <div className="actions-row">
            <button type="button" className="secondary" onClick={() => setStep('matches')}>
              View invite again
            </button>

            <button type="button" className="primary" onClick={handleRestart}>
              Start over
            </button>
          </div>
        </section>
      )}

      {step === 'summary' && (
        <section className="summary-stage">
          <h2>Your profile</h2>

          <div className="summary-grid">
            {summary.map((item) => (
              <article key={item.label} className="summary-card">
                <span>{item.label}</span>
                <strong>{item.value}</strong>
                <p>{item.note}</p>
              </article>
            ))}
          </div>

          <div className="actions-row">
            <button type="button" className="secondary" onClick={() => setStep('matches')}>
              Back
            </button>
            <button type="button" className="primary" onClick={handleRestart}>
              Restart
            </button>
          </div>
        </section>
      )}

      {debugMode && (
        <section className="debug-panel">
          <h3>Debug trace</h3>

          <div className="debug-grid">
            <div className="debug-card">
              <h4>Merged profile (priors + picks)</h4>
              <pre>{JSON.stringify(profile, null, 2)}</pre>
            </div>
            <div className="debug-card">
              <h4>Card answers only</h4>
              <pre>{JSON.stringify(cardAnswers, null, 2)}</pre>
            </div>
            <div className="debug-card">
              <h4>Soft rejected (A/B non-choice)</h4>
              <pre>{JSON.stringify(softRejectedTraits, null, 2)}</pre>
            </div>
            <div className="debug-card">
              <h4>Strong skips</h4>
              <pre>{JSON.stringify(hardRejectedTraits, null, 2)}</pre>
            </div>
            <div className="debug-card">
              <h4>Structured signals (top ranked pick)</h4>
              <pre>
                {JSON.stringify(
                  (currentMatch ?? lockedMatch)?.explanation?.signals ?? [],
                  null,
                  2
                )}
              </pre>
            </div>
          </div>
        </section>
      )}
    </main>
  )
}
