import { useCallback, useEffect, useMemo, useState } from 'react'
import Header from './components/Header'
import SearchBar from './components/SearchBar'
import RadioGrid from './components/RadioGrid'
import PlayerBar from './components/PlayerBar'
import { useAudioPlayer } from './hooks/useAudioPlayer'
import { useSleepTimer } from './hooks/useSleepTimer'
import { useFavorites } from './hooks/useFavorites'
import { useHiddenRadios } from './hooks/useHiddenRadios'
import { useTheme } from './hooks/useTheme'
import { usePwaInstall } from './hooks/usePwaInstall'
import { useMediaSession } from './hooks/useMediaSession'
import AdUnit from './components/AdUnit'
import Footer from './components/Footer'
import SortBar from './components/SortBar'
import { AD_SLOTS } from './config/adsense'
import { categories } from './data/radios'
import { sortRadios } from './utils/sortRadios'
import { getAllRadios, getFeaturedRadios, getIndexableCitiesWithState, getIndexableStates, getRadioById, getRadioByPath, searchRadios } from './data/radioRepository'
import { isCityEditorialReady } from './data/cityEditorial.js'
import { homeFaqItems } from './data/homeFaq.js'
import { HOME_EDITORIAL_PARAGRAPHS, HOME_EDITORIAL_TITLE } from './data/homeEditorial.js'
import { useRecentRadios } from './hooks/useRecentRadios.js'
import './styles/shared.css'
import './App.css'

const STATE_FILTER_STORAGE_KEY = 'franca-fm-state-filter'
const CITY_TO_STATE = Object.fromEntries(getAllRadios().map((radio) => [radio.city, radio.state]))

function getInitialStateFilter() {
  try {
    const stored = localStorage.getItem(STATE_FILTER_STORAGE_KEY)
    if (stored === 'all' || Object.values(CITY_TO_STATE).some((state) => state === stored)) return stored
  } catch { /* ignore */ }
  return 'São Paulo'
}

function App() {
  const [search, setSearch] = useState(() => new URLSearchParams(window.location.search).get('q') || '')
  const [category, setCategory] = useState('all')
  const [stateFilter, setStateFilter] = useState(getInitialStateFilter)
  const [sortBy, setSortBy] = useState('default')
  const requestedRadio = useMemo(() => {
    const radioPath = new URLSearchParams(window.location.search).get('radio')
    return radioPath ? getRadioByPath(radioPath) : null
  }, [])

  const states = useMemo(
    () => [...new Set(Object.values(CITY_TO_STATE).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'pt-BR')),
    [],
  )

  const { favorites, isFavorite, toggleFavorite } = useFavorites()
  const { recentIds, addRecent } = useRecentRadios()
  const { hidden, isHidden, hideRadio, unhideRadio } = useHiddenRadios()
  const { theme, toggleTheme } = useTheme()
  const { canInstall, installed, install } = usePwaInstall()

  const {
    currentRadio,
    isPlaying,
    isLoading,
    volume,
    error,
    setVolume,
    play,
    pause,
    stop,
    togglePlay,
  } = useAudioPlayer()

  const {
    minutes: sleepMinutes,
    setMinutes: setSleepMinutes,
    remainingSeconds: sleepRemainingSeconds,
    isActive: isSleepActive,
    startSleep,
    cancelSleep,
  } = useSleepTimer({ onExpire: pause })

  const handleStop = useCallback(() => {
    cancelSleep()
    stop()
  }, [cancelSleep, stop])

  const filteredRadios = useMemo(() => {
    const filtered = searchRadios(search).filter((radio) => {
      if (radio.isAvailable === false && category !== 'hidden') return false
      const radioHidden = hidden.includes(radio.id)

      if (category === 'hidden') {
        if (!radioHidden) return false
      } else if (radioHidden) {
        return false
      }

      const matchesCategory =
        category === 'all' ||
        category === 'hidden' ||
        (category === 'favorites' && favorites.includes(radio.id)) ||
        radio.genres.includes(category)

      const matchesState = stateFilter === 'all' || radio.state === stateFilter

      return matchesCategory && matchesState
    })

    return sortRadios(filtered, sortBy)
  }, [search, category, stateFilter, favorites, hidden, sortBy])

  const currentIndex = useMemo(() => {
    if (!currentRadio) return -1
    return filteredRadios.findIndex((r) => r.id === currentRadio.id)
  }, [currentRadio, filteredRadios])

  const playPrevious = useCallback(() => {
    if (currentIndex > 0) play(filteredRadios[currentIndex - 1])
  }, [currentIndex, filteredRadios, play])

  const playNext = useCallback(() => {
    if (currentIndex >= 0 && currentIndex < filteredRadios.length - 1) {
      play(filteredRadios[currentIndex + 1])
    }
  }, [currentIndex, filteredRadios, play])

  const playAndRemember = useCallback((radio) => {
    addRecent(radio.id)
    play(radio)
  }, [addRecent, play])

  const hasPrevious = currentIndex > 0
  const hasNext = currentIndex >= 0 && currentIndex < filteredRadios.length - 1
  const catalogRadios = getAllRadios().filter((radio) => radio.isAvailable !== false)
  const indexableCities = getIndexableCitiesWithState()
    .filter((city) => isCityEditorialReady(city.stateSlug, city.slug))
  const indexableStates = getIndexableStates()
  const featuredRadios = getFeaturedRadios()

  const resumeCurrentRadio = useCallback(() => {
    if (!isPlaying && currentRadio) play(currentRadio)
  }, [currentRadio, isPlaying, play])

  useEffect(() => {
    if (!requestedRadio) return
    setSearch('')
    setCategory('all')
    setStateFilter(requestedRadio.state || 'all')
  }, [requestedRadio])

  useMediaSession({
    radio: currentRadio,
    isPlaying,
    onPlay: resumeCurrentRadio,
    onPause: pause,
    onStop: handleStop,
    onPrevious: playPrevious,
    onNext: playNext,
    hasPrevious,
    hasNext,
  })

  useEffect(() => {
    document.getElementById('app-loader')?.classList.add('app-loader--done')
  }, [])

  useEffect(() => {
    const url = new URL(window.location.href)
    if (search.trim()) url.searchParams.set('q', search.trim())
    else url.searchParams.delete('q')
    window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`)
    const robots = document.head.querySelector('meta[name="robots"]')
    const hasRadioSelection = new URLSearchParams(window.location.search).has('radio')
    if (robots) robots.content = search.trim() || hasRadioSelection ? 'noindex,follow' : 'index,follow'
  }, [search])

  useEffect(() => {
    try {
      localStorage.setItem(STATE_FILTER_STORAGE_KEY, stateFilter)
    } catch { /* ignore */ }
  }, [stateFilter])

  return (
    <div className="app">
      <div className="app__bg" aria-hidden="true">
        <div className="app__orb app__orb--1" />
        <div className="app__orb app__orb--2" />
        <div className="app__orb app__orb--3" />
      </div>

      <main className="app__main">
        <Header
          theme={theme}
          onToggleTheme={toggleTheme}
          canInstall={canInstall}
          installed={installed}
          onInstall={install}
        />

        <SearchBar
          value={search}
          onChange={setSearch}
          category={category}
          onCategoryChange={setCategory}
          categories={categories}
          states={states}
          state={stateFilter}
          onStateChange={setStateFilter}
        />

        {(search || stateFilter !== 'all' || category !== 'all') && (
          <button
            className="catalog-reset"
            type="button"
            onClick={() => { setSearch(''); setStateFilter('all'); setCategory('all') }}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
              <path d="M3 10a9 9 0 1 1 2.6 8.4" />
              <path d="M3 4v6h6" />
            </svg>
            <span>Limpar busca e filtros</span>
          </button>
        )}
        <SortBar value={sortBy} onChange={setSortBy} />

        {!currentRadio && <AdUnit slot={AD_SLOTS.top} format="horizontal" className="ad-unit--top" />}

        <div className="app__stats">
          <span>
            {category === 'favorites'
              ? `${filteredRadios.length} favorita${filteredRadios.length !== 1 ? 's' : ''}`
              : category === 'hidden'
                ? `${filteredRadios.length} oculta${filteredRadios.length !== 1 ? 's' : ''}`
                : `${filteredRadios.length} rádio${filteredRadios.length !== 1 ? 's' : ''} disponíve${filteredRadios.length !== 1 ? 'is' : 'l'}${stateFilter !== 'all' ? ` em ${stateFilter}` : ''}`}
          </span>
          {currentRadio && isPlaying && (
            <span className="app__now-playing">
              Tocando agora: <strong>{currentRadio.name}</strong>
            </span>
          )}
        </div>

        <RadioGrid
          radios={filteredRadios}
          currentRadio={currentRadio}
          isPlaying={isPlaying}
          isLoading={isLoading}
          isFavorite={isFavorite}
          isHidden={isHidden}
          showHidden={category === 'hidden'}
          onPlay={playAndRemember}
          onToggleFavorite={toggleFavorite}
          onHide={hideRadio}
          onUnhide={unhideRadio}
          emptyCategory={
            category === 'favorites' && favorites.length === 0
              ? 'favorites'
              : category === 'hidden' && hidden.length === 0
                ? 'hidden'
                : null
          }
        />

        {recentIds.length > 0 && <section className="app__recent-radios" aria-labelledby="recent-radios-title">
          <h2 id="recent-radios-title">Ouvidas recentemente</h2>
          <ul>{recentIds.map(getRadioById).filter(Boolean).map((radio) => <li key={radio.id}><a href={`/${radio.path}`}>{radio.name} <span>{[radio.frequency, radio.city].filter(Boolean).join(' · ')}</span></a></li>)}</ul>
        </section>}

        {requestedRadio && <section className="app__requested-radio" aria-live="polite">
          <h2>{requestedRadio.name}</h2>
          <p>{[requestedRadio.frequency, requestedRadio.city, requestedRadio.state].filter(Boolean).join(' · ')}</p>
          {requestedRadio.isAvailable === false
            ? <><p>{requestedRadio.catalogNote}</p><a href={requestedRadio.replacementUrl} target="_blank" rel="noopener noreferrer">Ouvir {requestedRadio.replacementName || 'a estação atual'}</a></>
            : <button type="button" onClick={() => play(requestedRadio)}>Ouvir {requestedRadio.name}</button>}
        </section>}

        {!currentRadio && <AdUnit slot={AD_SLOTS.bottom} format="horizontal" className="ad-unit--bottom" />}

        <section className="app__seo-content" aria-labelledby="radio-directory-title">
          <div className="app__footer-copy">
            <h1 id="radio-directory-title">Ouça rádios FM ao vivo</h1>
            <p>
              Descubra estações de rádio brasileiras e internacionais em um player simples, rápido e com busca por nome,
              frequência ou cidade. Ouça rádio online grátis de São Paulo, Rio de Janeiro, Belo Horizonte, Curitiba,
              Porto Alegre, Salvador, Recife e Brasília, salve suas favoritas e alterne entre gêneros como pop, rock,
              sertanejo, notícias e internacional.
            </p>
          </div>

          <div className="app__featured-radios">
            <div className="app__directory-heading">
              <div>
                <h2>Rádios em destaque</h2>
                <p>Uma rádio por estado brasileiro, em ordem alfabética, para representar a cobertura nacional do catálogo. O restante das {catalogRadios.length} estações está organizado por estado, cidade e gênero logo abaixo.</p>
              </div>
              <span>{featuredRadios.length} rádios</span>
            </div>
            <div className="app__frequency-list">
              {featuredRadios.map((radio) => (
                <a href={`/${radio.path}`} key={radio.id}>
                  <strong>{radio.name}</strong>
                  <span>{[radio.state, radio.frequency].filter(Boolean).join(' · ')}</span>
                </a>
              ))}
            </div>
          </div>

          <nav className="app__seo-navigation" aria-label="Explorar rádios por localidade e gênero">
            <h2>Explore o catálogo</h2>
            <div className="app__seo-navigation-group">
              <h3>Estados</h3>
              <div className="app__seo-navigation-links">
                {indexableStates.map((state) => (
                  <a key={state.slug} href={`/${state.slug}`}>{state.name}</a>
                ))}
              </div>
            </div>
            <div className="app__seo-navigation-group">
              <h3>Principais cidades</h3>
              <div className="app__seo-navigation-links">
                {indexableCities.map((city) => (
                  <a key={city.slug} href={`/${city.stateSlug}/${city.slug}`}>{city.name}</a>
                ))}
              </div>
            </div>
            <div className="app__seo-navigation-group">
              <h3>Gêneros</h3>
              <div className="app__seo-navigation-links">
                <a href="/genero/pop">Pop</a>
                <a href="/genero/popular">Popular/Eclética</a>
                <a href="/genero/rock">Rock</a>
                <a href="/genero/sertanejo">Sertanejo</a>
                <a href="/genero/noticias">Notícias</a>
                <a href="/genero/adulto-flashback">Adulto/Flashback</a>
                <a href="/genero/gospel">Gospel</a>
                <a href="/genero/mpb">MPB/Música Brasileira</a>
                <a href="/genero/esportes">Esportes</a>
                <a href="/genero/internacional">Internacional</a>
              </div>
            </div>
          </nav>

          <section className="app__home-editorial" aria-labelledby="home-editorial-title">
            <h2 id="home-editorial-title">{HOME_EDITORIAL_TITLE}</h2>
            {HOME_EDITORIAL_PARAGRAPHS.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          </section>

          <section className="app__faq" aria-labelledby="home-faq-title">
            <h2 id="home-faq-title">Perguntas frequentes sobre ouvir rádio online</h2>
            {homeFaqItems.map((item) => (
              <details key={item.q}>
                <summary>{item.q}</summary>
                <p>{item.a}</p>
              </details>
            ))}
          </section>

        </section>

        <Footer />
      </main>

      <PlayerBar
        radio={currentRadio}
        isPlaying={isPlaying}
        isLoading={isLoading}
        volume={volume}
        error={error}
        isFavorite={currentRadio ? isFavorite(currentRadio.id) : false}
        hasPrevious={hasPrevious}
        hasNext={hasNext}
        onPrevious={playPrevious}
        onNext={playNext}
        onTogglePlay={togglePlay}
        onStop={handleStop}
        onVolumeChange={setVolume}
        onToggleFavorite={toggleFavorite}
        sleepMinutes={sleepMinutes}
        onSleepMinutesChange={setSleepMinutes}
        sleepRemainingSeconds={sleepRemainingSeconds}
        isSleepActive={isSleepActive}
        onSleepStart={startSleep}
        onSleepCancel={cancelSleep}
      />
    </div>
  )
}

export default App
