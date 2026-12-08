import CoverHologram from './CoverHologram'
import { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import type { CSSProperties, ReactNode } from 'react'
import { slides, loads, moments, snacks, sweetBreakfast, saltyBreakfast, meals, desserts, carbMeals } from './data'
import type { Dish } from './data'
import logoUrl from '../logo-uchange.png'
import './styles.css'

const images = import.meta.glob('./assets/*.jpg', { eager: true, import: 'default', query: '?url' }) as Record<string, string>
const formatter = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 1 })
const fmt = (value: number) => formatter.format(value)
const span = (low: number, high: number, weight = 1) => `${fmt(low * weight)}–${fmt(high * weight)}`
const indexLabel = (index: number) => String(index + 1).padStart(2, '0')
const icons = ['◇', '≋', '◔', '☼', '▤', '◈', '▤', '☽', '▤', '◎', '◉', '⋮', '✚', '☾', '✓', '▤']

function Photo({ name, dish, showFallbackName = true }: { name?: string; dish: string; showFallbackName?: boolean }) {
  const [failed, setFailed] = useState(false)
  const src = images[`./assets/${name}.jpg`]
  return <div className="photo">{src && !failed
    ? <img src={src} alt={`Foto ilustrativa de ${dish}`} onError={() => setFailed(true)} />
    : <div className="photoFallback"><span aria-hidden="true">◇</span>{showFallbackName && dish}</div>}</div>
}

function Gallery({ groups }: { groups: { label: string; dishes: Dish[] }[] }) {
  const [group, selectGroup] = useState(0)
  const [page, selectPage] = useState(0)
  const [expanded, expand] = useState('')
  const dishes = groups[group].dishes
  const choose = (next: number) => { selectPage(next); expand('') }
  return <div className="gallery">
    <div className="galleryControls">
      <div className="segments" aria-label="Tipo de plato">{groups.map(({ label }, i) =>
        <button key={label} aria-pressed={group === i} onClick={() => { selectGroup(i); choose(0) }}>{label}</button>)}</div>
      <div className="paging">
        <button disabled={!page} onClick={() => choose(page - 1)} aria-label="Platos anteriores">←</button>
        <span>{page + 1} / {Math.ceil(dishes.length / 3)}</span>
        <button disabled={(page + 1) * 3 >= dishes.length} onClick={() => choose(page + 1)} aria-label="Platos siguientes">→</button>
      </div>
    </div>
    <div className="dishGrid">{dishes.slice(page * 3, page * 3 + 3).map(([dish, day, carbs, protein, portion, photo]) =>
      <button className="dish card" key={dish} aria-expanded={expanded === dish} onClick={() => expand(expanded === dish ? '' : dish)}>
        <Photo name={photo} dish={dish} />
        <div className="dishText"><span className="pill">{day}</span><strong>{dish}</strong>
          <small>≈{carbs} g HC · {protein} g prot</small>
          <span className="portion">{expanded === dish ? portion : 'Ver ración estimada ↗'}</span>
        </div>
      </button>)}</div>
    <small className="muted">Macros orientativos por ración. HC = hidratos de carbono.</small>
  </div>
}

function Metric({ number, unit, label, detail }: { number: string; unit: string; label: string; detail: string }) {
  const [progress, setProgress] = useState(1)
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const start = performance.now()
    let frame: number
    function tick(now: number) {
      const elapsed = Math.min((now - start) / 570, 1)
      setProgress(1 - (1 - elapsed) ** 3)
      if (elapsed < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [])
  const count = number.split('–').map(part => {
    const scaled = Number(part.replace(',', '.')) * progress
    return fmt(part.includes(',') ? scaled : Math.round(scaled))
  }).join('–')
  return <div className="metric card"><p className="micro">{label}</p><div className="metricValue"><strong className="neon" aria-label={number}>{count}</strong> <span>{unit}</span></div><p>{detail}</p></div>
}

function Fuel({ weight }: { weight: number }) {
  const [load, setLoad] = useState(2)
  const current = loads[load]
  return <div className="fuel split">
    <div>
      <div className="big neon" aria-live="polite">{span(current.low, current.high)} <small>g/kg</small></div>
      <div className="weightResult">{span(current.low, current.high, weight)} g <span>para {fmt(weight)} kg</span></div>
      <p className="lede">Come según lo que vas a gastar. El día de partido no se improvisa: se carga.</p>
      <div className="slider card">
        <label htmlFor="load" className="micro">CARGA DEL DÍA</label>
        <input id="load" type="range" min="0" max="2" step="1" value={load} aria-valuetext={current.name} onChange={e => setLoad(+e.target.value)} />
        <div className="loadOptions">{loads.map((item, i) => <button key={item.name} aria-pressed={load === i} onClick={() => setLoad(i)}>{item.name}</button>)}</div>
      </div>
    </div>
    <div className="fuelCard card">
      <span className="micro">OBJETIVO DE HIDRATOS</span>
      <div className="gauge" style={{ '--fill': `${current.high / 9 * 270}deg` } as CSSProperties}>
        <div className="gaugeInner"><span aria-hidden="true">ϟ</span><b>{current.high}</b><small>g/kg · límite superior</small></div>
      </div>
      <div className="gaugeScale"><span>0 g/kg</span><span>9 g/kg</span></div>
      <p>{current.note}</p>
    </div>
  </div>
}

function clockLabel(minutes: number) {
  const minuteOfDay = ((minutes % 1440) + 1440) % 1440
  const hour = String(Math.floor(minuteOfDay / 60)).padStart(2, '0')
  const minute = String(minuteOfDay % 60).padStart(2, '0')
  const day = minutes < 0 ? ' (víspera)' : minutes >= 1440 ? ' (+1 día)' : ''
  return `${hour}:${minute}${day}`
}

function Match({ weight }: { weight: number }) {
  const [moment, setMoment] = useState(0)
  const [showSnacks, setShowSnacks] = useState(false)
  const [kickoff, setKickoff] = useState('20:00')
  const [hour, minute] = kickoff.split(':').map(Number)
  const start = hour * 60 + minute
  const end = start + 105
  const times = kickoff ? [
    'Todo el día',
    `${clockLabel(start - 240)}–${clockLabel(start - 180)}`,
    `${clockLabel(start - 180)}–${clockLabel(start - 120)}`,
    `${clockLabel(start)}–${clockLabel(end)}`,
    `${clockLabel(start + 45)}–${clockLabel(start + 60)}`,
    `${clockLabel(end)}–${clockLabel(end + 240)}`,
    '',
  ] : []
  const details = [
    [`${span(6, 8, weight)} g`, 'Hidratos a lo largo del día anterior', `6–8 g/kg · Objetivo para ${fmt(weight)} kg.`],
    [`${span(1, 3, weight)} g`, 'Comida rica en hidratos, baja en fibra y grasa', `1–3 g/kg · Objetivo para ${fmt(weight)} kg.`],
    ['400–600 ml', 'Bebe con tiempo', 'Toma una bebida con electrolitos.'],
    ['30–60 g/h', 'Hidratos durante el juego', 'Usa una bebida con hidratos o un gel.'],
    ['Bebida + bocado', 'Combustible en el descanso', 'Toma una bebida con hidratos y algo fácil de digerir.'],
    [`${fmt(weight)} g/h`, 'Empieza a recuperar', `${fmt(weight)} g de hidratos por hora (1 g/kg/h) + 20–25 g de proteína cada 3–4 h.`],
    ['30–60 g', 'Caseína antes de dormir', 'Yogur griego, requesón o batido de caseína.'],
  ]
  const [amount, title, detail] = details[moment]
  return <div className="match">
    <div className="matchOverview">
      <div className="matchFacts"><b><span className="neon">1.300–1.600</span> kcal por partido</b><span>60–70 % de hidratos</span></div>
      <div className="matchPlan card">
        <h2>Tu plan de partido</h2>
        <label>Hora del partido <input type="time" value={kickoff} onChange={e => setKickoff(e.target.value)} /></label>
        {kickoff && <button className="quietButton" onClick={() => setKickoff('')}>Borrar hora</button>}
      </div>
    </div>
    <div className="timeline" aria-label="Momentos del día de partido">{moments.map((item, i) =>
      <button key={item} aria-pressed={i === moment} onClick={() => setMoment(i)}>
        <i aria-hidden="true" /><span>{item}</span>{times[i] && <strong>{times[i]}</strong>}<small>{details[i][0]}</small>
      </button>)}</div>
    <div className="matchDetail card" aria-live="polite"><div><span className="micro">{moments[moment]}{times[moment] && ` · ${times[moment]}`}</span><strong className="neon">{amount}</strong></div><div><h3>{title}</h3><p>{detail}</p></div></div>
    {kickoff && <p className="matchEstimate muted">Horas estimadas con 90 min de juego y 15 min de descanso.</p>}
    <div className="matchRule"><p><b>Primero en el entrenamiento.</b> Nada nuevo el día del partido.</p>
      <button className="quietButton" aria-expanded={showSnacks} onClick={() => setShowSnacks(!showSnacks)}>{showSnacks ? 'Ocultar' : 'Ver'} avituallamientos <span aria-hidden="true">{showSnacks ? '−' : '+'}</span></button>
    </div>
    {showSnacks && <div className="snacks">{snacks.map(([label, items]) => <section key={label}><h3>{label}</h3><div className="snackGrid">{items.map(([dish, photo]: readonly [string, string?]) => <div className="card" key={dish}><Photo name={photo} dish={dish} /><p>{dish}</p></div>)}</div></section>)}</div>}
  </div>
}

function Supplements({ weight }: { weight: number }) {
  const [level, setLevel] = useState(0)
  const levels = [
    { label: 'Verde', subtitle: 'Con evidencia', color: 'green', list: [['Creatina', '3–5 g/día'], ['Cafeína', `3 mg/kg · ${fmt(3 * weight)} mg para ${fmt(weight)} kg · 60 min antes`], ['Nitrato', 'Remolacha'], ['Vitamina D', 'Solo si hay déficit']] },
    { label: 'Ámbar', subtitle: 'Solo con protocolo', color: 'amber', list: [['Beta-alanina', 'Con pauta y tolerancia'], ['Bicarbonato', 'Con pauta y tolerancia']] },
    { label: 'Rojo', subtitle: 'Sin evidencia o con riesgo', color: 'red', list: [['Productos sin evidencia', 'Evita gastar dinero en ellos'], ['Productos sin certificar', 'Riesgo de contaminación']] },
  ]
  const selected = levels[level]
  return <>
    <div className="supplements">
      <div className="traffic card" aria-label="Nivel de evidencia">{levels.map(({ label, subtitle, color }, i) =>
        <button key={color} className={color} aria-pressed={level === i} onClick={() => setLevel(i)}><i /><span><b>{label}</b><small>{subtitle}</small></span><span aria-hidden="true">›</span></button>)}</div>
      <div className={`suppDetail card ${selected.color}`} aria-live="polite">
        <h3><i />{selected.subtitle}</h3>
        {selected.list.map(([name, dose]) => <div className="suppRow" key={name}><b>{name}</b><span>{dose}</span></div>)}
      </div>
    </div>
    <p className="callout"><b>Primero la comida.</b> Solo productos certificados (Informed Sport / NSF). Un positivo por contaminación te deja fuera.</p>
  </>
}

function Hydration({ weight }: { weight: number }) {
  const [stage, setStage] = useState(0)
  const [before, setBefore] = useState('')
  const [after, setAfter] = useState('')
  const loss = Number(before) - Number(after)
  const stages = [
    ['Antes', '5–7 ml/kg', `${span(5, 7, weight)} ml para ${fmt(weight)} kg · 4 h antes`],
    ['Durante', '0,5–2 L/h', 'Según sudor. No esperes a la sed.'],
    ['Después', '1,5 L/kg', 'Por cada kilo perdido. Pésate antes y después.'],
  ]
  return <div className="split hydration">
    <div>
      <div className="segments">{stages.map(([name], i) => <button key={name} aria-pressed={stage === i} onClick={() => setStage(i)}>{name}</button>)}</div>
      <div className="big neon">{stages[stage][1]}</div><p className="lede">{stages[stage][2]}</p>
      <p className="muted">Las bebidas con sodio ayudan a retener el agua.</p>
      <div className="weigh card"><b>Calcula cuánto reponer</b><div>
        <label>Antes (kg)<input type="number" value={before} onChange={e => setBefore(e.target.value)} min="1" step="0.1" /></label>
        <label>Después (kg)<input type="number" value={after} onChange={e => setAfter(e.target.value)} min="1" step="0.1" /></label>
      </div><output>{Number(before) > 0 && Number(after) > 0 ? loss > 0 ? `${fmt(loss)} kg perdidos · ${fmt(loss * 1.5)} L a reponer` : 'No se registra pérdida de peso.' : 'Introduce los dos pesos.'}</output></div>
    </div>
    <div className="bottlePanel card">
      <div className="bottle" aria-hidden="true"><div style={{ height: [72, 30, 91][stage] + '%' }} /></div>
      <div className="urine"><span className="micro">COLOR DE LA ORINA</span><div aria-hidden="true">{['#fff9cd', '#f9e996', '#f9cf63', '#eda838', '#bb711e', '#9c4b19'].map(color => <i key={color} style={{ background: color }} />)}</div><small>Clara <span>Oscura</span></small></div>
    </div>
  </div>
}

function Sleep() {
  return <div className="split sleep">
    <div><div className="big neon">7–9 <small>h</small></div><div className="weightResult">Atletas <span>hacia 9–10 h</span></div>
      <p className="lede">Dormir más mejora el sprint y la precisión. Menos de 8 h se asocia con más lesiones.</p>
      <div className="sleepTips">{['Oscuridad', '16–19 °C', 'Sin pantallas', 'Luz de día', 'Siesta de 20–30 min'].map(tip => <span key={tip} className="pill">{tip}</span>)}</div>
    </div>
    <div className="card rhythm">
      <div className="micro">RITMO DE 24 HORAS · ESQUEMA</div>
      <svg viewBox="0 0 400 180" role="img" aria-label="El cortisol sube por la mañana y la melatonina por la noche">
        <path d="M0 52H400 M0 105H400 M0 158H400" stroke="#26344b" fill="none" />
        <path d="M0 147 C25 143 48 132 70 70 S110 35 133 78 S206 131 263 138 S345 158 400 144" stroke="#00E5FF" strokeWidth="3" fill="none" />
        <path d="M0 54 C37 40 62 72 90 115 S150 151 223 151 S289 147 322 111 S365 34 400 54" stroke="#3DFF7A" strokeWidth="3" fill="none" />
      </svg>
      <div className="gaugeScale"><span>00 h</span><span>06 h</span><span>12 h</span><span>18 h</span><span>24 h</span></div>
      <div className="legend"><span>Cortisol</span><span>Melatonina</span></div>
    </div>
  </div>
}

function CheatSheet({ weight }: { weight: number }) {
  const rows = [
    ['6–8', 'g/kg', 'Hidratos el día de partido', `${span(6, 8, weight)} g para ${fmt(weight)} kg`],
    ['1,6–2,2', 'g/kg', 'Proteína al día, repartida', `${span(1.6, 2.2, weight)} g para ${fmt(weight)} kg`],
    ['30–60', 'g/h', 'Hidratos durante el partido', 'Por hora de juego'],
    ['1,5', 'L/kg', 'Agua por cada kilo perdido', 'Tras el esfuerzo'],
    ['7–9', 'h', 'Sueño por noche', 'Cada noche'],
  ]
  return <div className="cheat card">
    {rows.map(([number, unit, label, detail], i) => <div className="cheatRow" key={label}><span className="micro">{indexLabel(i)}</span><div><b className="neon">{number}</b> <span>{unit}</span></div><strong>{label}</strong><small>{detail}</small></div>)}
    <div className="cheatFoot"><p>No es magia. Es combustible, proteína, agua y sueño. Todos los días.</p><button className="quietButton print" onClick={() => window.print()}>Imprimir ↗</button></div>
  </div>
}

function CarbMeals({ weight }: { weight: number }) {
  const goals = [
    [`${span(1, 2, weight)} g`, '1–2 g/kg'],
    ['30–60 g', 'Objetivo fijo'],
    [`${span(1, 3, weight)} g`, '1–3 g/kg'],
    [`${fmt(weight * 4)} g`, 'en las 4 h tras el partido'],
  ]

  return <div className="closingGroups">{carbMeals.map(({ name, dishes }, i) =>
    <section className="closingGroup card" key={name}>
      <header><h2>{name}</h2><strong className="neon">{goals[i][0]}</strong><p>{goals[i][1]}</p></header>
      <ul className="closingDishes">{dishes.map(([dish, day, photo]: readonly [string, string, string?]) =>
        <li className="closingDish card" key={dish}>
          <Photo name={photo} dish={dish} showFallbackName={false} />
          <div className="closingDishText"><span className="pill">{day}</span><strong>{dish}</strong></div>
        </li>)}</ul>
    </section>)}</div>
}

function SlideBody({ index, weight }: { index: number; weight: number }): ReactNode {
  switch (index) {
    case 1: return <><div className="metricGrid"><Metric number="6–8" unit="g/kg" label="HIDRATOS · PARTIDO" detail={`${span(6, 8, weight)} g para ${fmt(weight)} kg`} /><Metric number="1,6–2,2" unit="g/kg" label="PROTEÍNA · AL DÍA" detail={`${span(1.6, 2.2, weight)} g para ${fmt(weight)} kg`} /><Metric number="1,5" unit="L/kg" label="AGUA · RECUPERACIÓN" detail="1,5 L por kg perdido" /></div><p className="lede">Si te quedas con 3 números, que sean estos. Todo lo demás es el cómo.</p></>
    case 2: return <Fuel weight={weight} />
    case 3: return <div className="split"><div><div className="big neon">1–2 <small>g/kg</small></div><div className="weightResult">{span(1, 2, weight)} g <span>para {fmt(weight)} kg</span></div><p className="lede">El desayuno repone el glucógeno del hígado tras la noche. Si entrenas por la mañana, prioriza los hidratos.</p></div><div className="breakfastPhotos dishGrid">{[sweetBreakfast[0], saltyBreakfast[0]].map(([dish, day, carbs, protein, , photo]) => <div className="dish card" key={dish}><Photo name={photo} dish={dish} /><div className="dishText"><span className="pill">{day}</span><strong>{dish}</strong><small>≈{carbs} g HC · {protein} g prot</small></div></div>)}</div></div>
    case 4: return <Gallery groups={[{ label: 'Dulces', dishes: sweetBreakfast }, { label: 'Salados', dishes: saltyBreakfast }]} />
    case 5: return <div className="split"><div><div className="big neon">0,4 <small>g/kg</small></div><div className="weightResult">≈{fmt(0.4 * weight)} g <span>por comida · {fmt(weight)} kg</span></div><p className="lede">Repartir la proteína en 3–4 comidas construye más músculo que concentrarla en una.</p></div><div className="card serving"><span className="micro">REPARTE TU PROTEÍNA</span>{['Desayuno', 'Comida', 'Merienda', 'Cena'].map(name => <div key={name}><b>{name}</b><span /></div>)}</div></div>
    case 6: return <><p className="slideIntro">Primera ingesta preferiblemente líquida. Después, platos ricos en hidratos y cocinados con poca grasa.</p><Gallery groups={[{ label: 'Platos salados', dishes: meals }]} /></>
    case 7: return <div className="split"><div><div className="big neon">30–60 <small>g</small></div><div className="weightResult">de caseína <span>antes de dormir</span></div><p className="lede">Mientras duermes, el músculo se repara. Dale material antes de acostarte.</p></div><div className="card night"><div className="moon" aria-hidden="true" /><div><span className="micro">FUENTES DE CASEÍNA</span><h3>Yogur griego<br />Requesón<br />Batido de caseína</h3></div></div></div>
    case 8: return <><p className="slideIntro">Tras competir, los dulces caseros también aportan hidratos para recuperar. Te los has ganado.</p><Gallery groups={[{ label: 'Dulces', dishes: desserts }, { label: 'Salados', dishes: meals }]} /></>
    case 9: return <Match weight={weight} />
    case 10: return <Hydration weight={weight} />
    case 11: return <Supplements weight={weight} />
    case 12: return <div className="split"><div><p className="statement">Si falta energía, <em className="neon">baja el rendimiento.</em></p><p className="lede">Cuando comes poco de forma sostenida, tu cuerpo tiene menos energía para rendir y cuidar tu salud.</p></div><div className="card signals"><h3>5 señales de alerta</h3>{['Cansancio constante', 'Lesiones que se repiten', 'Bajada de rendimiento', 'Mal sueño', 'Cambios de humor'].map(signal => <div key={signal}><i />{signal}</div>)}</div></div>
    case 13: return <Sleep />
    case 14: return <CheatSheet weight={weight} />
    case 15: return <CarbMeals weight={weight} />
    default: return null
  }
}

function getSlide() {
  const number = Number(window.location.hash.slice(1))
  return Number.isInteger(number) && number >= 1 && number <= slides.length ? number - 1 : 0
}

function getWeight() {
  try {
    const value = Number(localStorage.getItem('uchange-peso'))
    if (Number.isFinite(value) && value > 0) return value
  } catch { /* La presentación funciona sin almacenamiento. */ }
  return 75
}

function App() {
  const [index, setIndex] = useState(getSlide)
  const [weight, setWeight] = useState(getWeight)
  const [input, setInput] = useState(() => String(getWeight()))
  const thumbnails = useRef<HTMLElement>(null)
  const [name, title, kicker, source] = slides[index]
  function go(next: number) {
    if (next < 0 || next >= slides.length) return
    setIndex(next)
    window.location.hash = String(next + 1)
  }
  useEffect(() => {
    const sync = () => setIndex(getSlide())
    window.addEventListener('hashchange', sync)
    return () => window.removeEventListener('hashchange', sync)
  }, [])
  useEffect(() => {
    const rail = thumbnails.current
    const current = rail?.querySelector<HTMLElement>('[aria-current="page"]')
    if (rail && current) {
      const railBounds = rail.getBoundingClientRect()
      const currentBounds = current.getBoundingClientRect()
      if (currentBounds.left < railBounds.left || currentBounds.right > railBounds.right) {
        rail.scrollLeft += currentBounds.left - railBounds.left - (railBounds.width - currentBounds.width) / 2
      }
    }
    if (matchMedia('(max-width: 650px)').matches) window.scrollTo(0, 0)
  }, [index])
  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.altKey || event.ctrlKey || event.metaKey || (event.target instanceof Element && event.target.closest('input, textarea, select, [contenteditable]'))) return
      const destinations: Record<string, number> = { ArrowLeft: index - 1, ArrowRight: index + 1, Home: 0, End: slides.length - 1 }
      const next = destinations[event.key]
      if (next === undefined) return
      event.preventDefault()
      go(next)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [index])

  function updateWeight(value: string) {
    setInput(value)
    const parsed = Number(value)
    if (Number.isFinite(parsed) && parsed > 0) {
      setWeight(parsed)
      try { localStorage.setItem('uchange-peso', String(parsed)) } catch { /* Conserva el valor en esta sesión. */ }
    }
  }

  return <div className="shell">
    <header className="topbar">
      <a className="brand" href="#1" aria-label="Uchangenutrition, portada"><img className="brandLogo" src={logoUrl} alt="" /></a>
      <div className="topRight"><span className="edition"><i /> ATLETA DE ÉLITE</span><label className="weight"><span>Tu peso</span><input type="number" inputMode="decimal" min="0.1" step="0.1" value={input} onChange={e => updateWeight(e.target.value)} onBlur={() => setInput(String(weight))} /><span>kg</span></label></div>
    </header>
    <main>
      <article className={`stage slide-${index + 1}`} aria-label={name} key={index}>
        <div className="stageIndex">{indexLabel(index)} <span>/ {slides.length}</span></div>
        {index === 0 ? <div className="hero">
          <div className="heroCopy"><p className="micro chapter"><i />{kicker}</p><h1>Tu rendimiento<br /> no es casualidad,<br /> es <em className="neon">nutrición</em></h1><p className="heroSub">Nutrición basada en evidencia<br className="desktopBreak" /> para rendir al máximo</p>
            <button className="primary" onClick={() => go(1)}>Empezar <span aria-hidden="true">→</span></button></div>
          <CoverHologram />
        </div> : <div className="slideContent">
          <header className="slideHead"><p className="micro chapter"><i />{kicker}</p><h1>{title}</h1></header>
          <SlideBody index={index} weight={weight} />
        </div>}
        {source && <footer className="source"><span aria-hidden="true">◇</span> {source}</footer>}
      </article>
      <div className="navline">
        <div className="progress" role="progressbar" aria-label="Progreso" aria-valuenow={index + 1} aria-valuemin={0} aria-valuemax={slides.length}><i style={{ width: `${(index + 1) / slides.length * 100}%` }} /></div>
        <div className="arrows"><button disabled={index === 0} onClick={() => go(index - 1)} aria-label="Diapositiva anterior">←</button><span>{indexLabel(index)} / {slides.length}</span><button disabled={index === slides.length - 1} onClick={() => go(index + 1)} aria-label="Diapositiva siguiente">→</button></div>
      </div>
      <nav className="thumbs" ref={thumbnails} aria-label="Miniaturas de las diapositivas">{slides.map(([label], i) =>
        <a key={label} href={`#${i + 1}`} aria-current={i === index ? 'page' : undefined} title={label}><span className="thumbTop"><small>{indexLabel(i)}</small><i aria-hidden="true">{icons[i]}</i></span><span>{label}</span></a>)}</nav>
    </main>
  </div>
}

createRoot(document.getElementById('root')!).render(<App />)
