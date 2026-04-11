import { Fragment, useEffect, useState } from 'react'
import type { Kanji } from './Kanji'
import { capitalise, cleanString, expandCounts } from './utils'

function App() {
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
    .toSorted((a, b) => b.score - a.score)
    .slice(0, 100)
    .map(result => result.kanji)

  return (
    <>
      <main>
        <label>
          Search for WaniKani radicals:
          <input
            type="text"
            value={rawQuery}
            onChange={event => setRawQuery(event.target.value)}
          />
        </label>

        {hasResults && (
          <ol id="results">
            {processedResults.map(result => (
              <li key={result.char}>
                <article>
                  <div className="kanji">{result.char}</div>

                  <a className="english-name" href={result.href}>
                    {capitalise(result.englishName)}
                  </a>

                  <div className="elements">
                    {result.displayElements.map(element => (
                      <Fragment key={element}>
                        <span className="element">{element}</span>{' '}
                      </Fragment>
                    ))}
                  </div>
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
