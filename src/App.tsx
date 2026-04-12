import { useEffect, useRef, useState } from 'react'
import type { Kanji } from './Kanji'
import { capitalise, cleanString, expandCounts } from './utils'

const MAX_RESULTS = 100

function App() {
  const inputRef = useRef<HTMLInputElement | null>(null)
  const [rawQuery, setRawQuery] = useState('')
  const [kanji, setKanji] = useState<Kanji[] | 'loading'>('loading')
  const isLoading = kanji === 'loading'

  useEffect(() => {
    let mounted = true

    import('./imported-data').then(({ kanji }) => {
      if (mounted) setKanji(kanji)
    })

    return () => {
      mounted = false
    }
  }, [])

  const query = expandCounts(cleanString(rawQuery))
  const hasQuery = query.length > 0

  const results =
    isLoading || !hasQuery
      ? []
      : kanji.flatMap(kanji => kanji.match(query) ?? [])
  const hasResults = results.length > 0

  const processedResults = results
    .toSorted((a, b) => {
      // If the scores are tied, prefer simple kanji
      if (a.score === b.score)
        return a.kanji.deepElementCount - b.kanji.deepElementCount

      return b.score - a.score
    })
    .slice(0, MAX_RESULTS)
    .map(result => result.kanji)

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      const hasMetaOrControl = event.ctrlKey || event.metaKey
      const hasOtherModifier = event.altKey || event.shiftKey
      const hasModifier = hasMetaOrControl || hasOtherModifier

      const { key } = event
      const isUp = key === 'ArrowUp'
      const isDown = key === 'ArrowDown'
      const isEnter = key === 'Enter'

      const isTyping = (() => {
        if (!hasModifier) {
          if (key.length === 1) return true
          if (['ArrowLeft', 'ArrowRight', 'Backspace'].includes(key))
            return true
        }
        if (hasMetaOrControl && key === 'a') return true
        return false
      })()

      const isInputFocused = document.activeElement === inputRef.current

      if (!hasModifier && (isUp || isDown)) {
        event.preventDefault()

        if (isInputFocused) {
          if (isDown) focusResult(document.querySelector('[data-result]'))
          return
        }

        const focusedResult = document.activeElement?.closest('[data-result]')
        if (!focusedResult) return

        if (isUp) {
          const { previousElementSibling } = focusedResult
          if (previousElementSibling) {
            focusResult(previousElementSibling)
          } else {
            inputRef.current?.focus()
          }
        }

        if (isDown) focusResult(focusedResult?.nextElementSibling)

        return
      }

      if (isTyping && !isInputFocused) {
        inputRef.current?.focus()
        return
      }

      if (isEnter && isInputFocused && !hasOtherModifier) {
        const anchor = document.querySelector('[data-result] a')
        if (anchor instanceof HTMLAnchorElement) {
          if (hasMetaOrControl) {
            window.open(anchor.href, '_blank')
          } else {
            anchor.click()
          }
        }
        return
      }
    }

    window.addEventListener('keydown', handleKeyDown)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [])

  return (
    <>
      <main>
        <label>
          Search for WaniKani radicals:
          <input
            ref={inputRef}
            type="search"
            value={rawQuery}
            onChange={event => setRawQuery(event.target.value)}
            autoFocus
          />
        </label>

        {hasQuery && (
          <p aria-live="polite" aria-atomic className="sr-only">
            Found {results.length} matching kanji.{' '}
            {results.length > MAX_RESULTS &&
              `Showing top ${MAX_RESULTS} results.`}
          </p>
        )}

        {hasResults && (
          <ol id="results">
            {processedResults.map(result => (
              <li key={result.char} data-result>
                <article aria-label={`${result.char} ${result.englishName}`}>
                  <div className="kanji">{result.char}</div>

                  <a
                    className="english-name"
                    href={result.href}
                    aria-description="View on Jisho"
                  >
                    {capitalise(result.englishName)}
                  </a>

                  <ul className="elements" aria-description="Elements">
                    {result.displayElements.map((element, index) => (
                      <li key={index} className="element">
                        {element}
                      </li>
                    ))}
                  </ul>
                </article>
              </li>
            ))}
          </ol>
        )}

        {!hasQuery && (
          <section>
            <div className="emoji">🦀</div>
            <h1>WaniKani Radical Search</h1>
            <p>Find kanji using radicals from WaniKani</p>
          </section>
        )}

        {hasQuery && !isLoading && !hasResults && (
          <section>
            <div className="emoji">🤷</div>
            <h1>No results</h1>
            <p>Make sure your radicals are correct</p>
          </section>
        )}

        {hasQuery && isLoading && (
          <section>
            <div className="emoji">🔭</div>
            <h1>Loading kanji&hellip;</h1>
            <p>Downloading kanji data for instant searching</p>
          </section>
        )}
      </main>

      <footer>
        <p>
          ✨ Inspired by{' '}
          <a
            href="https://sschmidtu.github.io/mr-kanji-search-wtk/"
            rel="noopener"
          >
            Multi-Radical Kanji Search
          </a>{' '}
          by{' '}
          <a
            href="https://community.wanikani.com/t/multi-radical-kanji-search-web/46781"
            rel="noopener"
          >
            Saimin
          </a>
          .
        </p>

        <p>
          🦆 MIT Licensed source code on{' '}
          <a href="https://github.com/12joan/radical-search" rel="noopener">
            GitHub
          </a>
          .
        </p>
      </footer>
    </>
  )
}

export default App

function focusResult(container: Element | null | undefined) {
  container?.querySelector('a')?.focus()
}
