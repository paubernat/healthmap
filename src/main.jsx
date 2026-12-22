import React, { useEffect, useMemo, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/manrope'
import {
  ArrowUpRight,
  ArrowUpDown,
  Check,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  Heart,
  List,
  Map as MapIcon,
  MapPin,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Stethoscope,
  X,
  CalendarDays,
  Info,
  FlaskConical,
  ShieldMinus,
  ShieldQuestion,
  MapPinned,
  ChevronLeft,
} from 'lucide-react'
import { clean, districts, insurance, places, specialties } from './data'
import { MapView, GoldStar, Steps, Flask } from './Map'
import './style.css'

const basic = {
  q: '',
  district: '',
  spec: '',
  insurance: '',
  same: false,
  walk: false,
  lab: false,
  book: false,
  saved: false,
}
const sorts = ['Relevancia', 'Nombre A–Z', 'Más especialidades', 'Reserva online']
const readSaved = () => {
  try {
    return new Set(JSON.parse(localStorage.getItem('medimapa.saved')))
  } catch {
    return new Set()
  }
}
function Drop({ id, button, options, selected, onChange, menu, setMenu, align = '', className = '' }) {
  const active = menu === id
  return (
    <div className={'drop ' + align}>
      <button
        className={className}
        aria-haspopup="true"
        aria-expanded={active}
        onClick={() => setMenu(active ? '' : id)}
      >
        {button}
        {id !== 'sort' && <ChevronDown className="chev" size={15} />}
      </button>
      {active && (
        <div className="options" role="group">
          {options.map(([label, value]) => (
            <button
              key={label}
              aria-pressed={value === selected}
              onClick={() => {
                onChange(value)
                setMenu('')
              }}
            >
              {label}
              {value === selected && <Check size={17} />}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
function Save({ p, saved, toggle }) {
  return (
    <button
      aria-pressed={saved}
      className="icon save"
      title={saved ? 'Quitar de guardados' : 'Guardar centro'}
      aria-label={(saved ? 'Quitar de guardados ' : 'Guardar ') + p.name}
      onClick={() => toggle(p.id)}
    >
      <Heart size={21} fill={saved ? 'currentColor' : 'none'} />
    </button>
  )
}
function Cover({ p }) {
  const Icon = [ShieldCheck, ShieldMinus, ShieldQuestion][p.cover]
  return (
    <span className={'cover c' + p.cover}>
      <Icon size={15} />
      {insurance[p.cover]}
    </span>
  )
}
function Services({ p }) {
  if (p.lab)
    return (
      <div className="services lab">
        <Flask size={16} /> Análisis clínicos
      </div>
    )
  const visible = p.services.slice(0, 2)
  return (
    <div className="services">
      {visible[0]}
      {visible[1] && (
        <>
          <i>·</i>
          {visible[1]}
        </>
      )}
      {p.services.length > 2 && <b title={p.services.slice(2).join(', ')}>+{p.services.length - 2}</b>}
    </div>
  )
}
function Card({ p, open, book, saved, toggle, hover }) {
  return (
    <article className="card" onMouseEnter={() => hover(p.id)} onMouseLeave={() => hover(null)}>
      <div className="summary">
        <img className="photo" src={p.img} alt="" loading="lazy" />
        <div className="content">
          <h2>
            <button onClick={() => open(p)}>{p.name}</button>
          </h2>
          <p className="address">
            <MapPin size={14} />
            {p.address} · {p.district}
          </p>
          <Services p={p} />
          <Cover p={p} />
        </div>
        <Save {...{ p, saved, toggle }} />
      </div>
      <div className="actions">
        <div className="badges">
          {!!p.same && (
            <span className="same">
              <GoldStar size={15} />
              Misma visita
            </span>
          )}
          {!!p.walk && (
            <span className="walk">
              <Steps size={15} />
              Sin cita
            </span>
          )}
          {p.lab && (
            <span className="lab">
              <Flask size={14} />
              Laboratorio
            </span>
          )}
          {!p.same && !p.walk && !p.lab && (
            <span className="muted">
              <CalendarDays size={15} />
              Con cita previa
            </span>
          )}
        </div>
        {p.book ? (
          <button className="primary" onClick={() => book(p)}>
            Reservar cita <ArrowUpRight size={16} />
          </button>
        ) : (
          <button className="secondary" onClick={() => open(p)}>
            Ver ficha <ChevronRight size={16} />
          </button>
        )}
      </div>
    </article>
  )
}
function Modal({ close, children, title, back }) {
  const ref = useRef()
  useEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <div className="modal-body">
        <div className="modal-title">
          {back && (
            <button className="icon" aria-label="Volver" onClick={back}>
              <ChevronLeft />
            </button>
          )}
          <h2>{title}</h2>
          <button aria-label="Cerrar" className="icon" onClick={close}>
            <X size={21} />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}
function Details({ p, saved, toggle, book }) {
  return (
    <>
      <div className="identity">
        <img src={p.img} alt="" />
        <div>
          <h3>{p.name}</h3>
          <span>
            {p.address} · {p.district}
          </span>
          <Cover p={p} />
        </div>
        <Save {...{ p, saved, toggle }} />
      </div>
      <h4>{p.lab ? 'Laboratorio' : 'Especialidades'}</h4>
      <p>{p.lab ? 'Análisis clínicos y toma de muestras' : p.services.join(' · ')}</p>
      <h4>Pruebas diagnósticas</h4>
      {p.same && (
        <p className="info">
          <GoldStar />{' '}
          <span>
            <b>En la misma visita</b>
            <br />
            {p.same} durante la consulta, según indicación médica.
          </span>
        </p>
      )}
      {p.walk && (
        <p className="info">
          <Steps />{' '}
          <span>
            <b>Sin cita previa</b>
            <br />
            {p.walk}. Consulta el horario de admisión antes de acudir.
          </span>
        </p>
      )}
      {!p.walk && !p.same && <p>Consulta con el centro las pruebas disponibles y sus requisitos.</p>}
      <p className="notice">
        <Info size={17} />
        Ficha de ejemplo. La dirección, la cobertura y las pruebas son ficticias.
      </p>
      {p.book ? (
        <button className="primary wide" onClick={() => book(p)}>
          Reservar cita <ArrowUpRight size={17} />
        </button>
      ) : (
        <p>Sin reserva online en esta ficha.</p>
      )}
    </>
  )
}
function App() {
  const [f, update] = useState(basic),
    [saved, setSaved] = useState(readSaved),
    [sort, order] = useState(sorts[0])
  const [menu, setMenu] = useState(''),
    [modal, show] = useState(null),
    [hover, highlight] = useState(null)
  const [list, setList] = useState(false),
    [mobile, resize] = useState(window.innerWidth <= 820)
  const results = useRef()
  const change = (k, v) => update((old) => ({ ...old, [k]: v }))
  const drop = { menu, setMenu }
  const close = () => show(null)
  const open = (p) => show({ type: 'Centro', p })
  const book = (p) => show({ type: 'Reservar cita', p })
  function toggle(id) {
    const next = new Set(saved)
    next.has(id) ? next.delete(id) : next.add(id)
    setSaved(next)
    try {
      localStorage.setItem('medimapa.saved', JSON.stringify([...next]))
    } catch {}
  }
  useEffect(() => {
    const down = (e) => {
      if (!e.target.closest('.drop')) setMenu('')
    }
    const escape = (e) => {
      if (e.key === 'Escape') setMenu('')
    }
    const screen = () => resize(window.innerWidth <= 820)
    window.addEventListener('pointerdown', down)
    window.addEventListener('keydown', escape)
    window.addEventListener('resize', screen)
    return () => {
      window.removeEventListener('pointerdown', down)
      window.removeEventListener('keydown', escape)
      window.removeEventListener('resize', screen)
    }
  }, [])
  const key = JSON.stringify(f) + (f.saved ? [...saved].join(',') : '')
  const filtered = useMemo(() => {
    const match = places.filter((p) => {
      if (
        (f.saved && !saved.has(p.id)) ||
        (f.district && p.district !== f.district) ||
        (f.insurance && insurance[p.cover] !== f.insurance) ||
        (f.spec && !p.services.includes(f.spec))
      )
        return false
      if (['lab', 'walk', 'same', 'book'].some((k) => f[k] && !p[k])) return false
      const haystack = clean(
        [
          p.name,
          p.address,
          p.district,
          'Madrid',
          p.same,
          p.walk,
          ...p.services,
          p.lab ? 'laboratorio análisis clínicos muestras' : 'centro médico',
        ].join(' '),
      )
      return clean(f.q)
        .split(/\s+/)
        .every((word) => haystack.includes(word))
    })
    if (sort === sorts[1]) match.sort((a, b) => a.name.localeCompare(b.name, 'es'))
    if (sort === sorts[2]) match.sort((a, b) => b.services.length - a.services.length)
    if (sort === sorts[3]) match.sort((a, b) => Number(b.book) - Number(a.book))
    return match
  }, [key, sort])
  useEffect(() => {
    results.current.scrollTop = 0
    highlight(null)
  }, [key, sort, list])
  const active = Object.values(f).some(Boolean)
  const options = (label, items) => [[label, ''], ...items.map((t) => [t, t])]
  const zone = (
    <Drop
      {...drop}
      id="zone"
      className="zone"
      button={
        <>
          <MapPin size={18} />
          {f.district || 'Madrid'}
        </>
      }
      options={options('Todo Madrid', districts)}
      selected={f.district}
      onChange={(v) => change('district', v)}
    />
  )
  const filterDrop = (id, title, items, icon) => (
    <Drop
      {...drop}
      id={id}
      className={'filter ' + (f[id] ? 'on' : '')}
      button={
        <>
          {icon}
          {f[id] || title}
        </>
      }
      options={options(id === 'spec' ? 'Todas las especialidades' : 'Todos los seguros', items)}
      selected={f[id]}
      onChange={(v) => update({ ...f, [id]: v, ...(id === 'spec' && v ? { lab: false } : {}) })}
    />
  )
  const chip = (name, label, icon) => (
    <button
      className={'filter ' + (f[name] ? 'on' : '')}
      aria-pressed={f[name]}
      onClick={() => update({ ...f, [name]: !f[name], ...(name === 'lab' && !f.lab ? { spec: '' } : {}) })}
    >
      {icon}
      {label}
    </button>
  )
  const tabs = (
    <div className="tabs">
      <button className={!list ? 'selected' : ''} aria-pressed={!list} onClick={() => setList(false)}>
        <MapIcon />
        Mapa
      </button>
      <button className={list ? 'selected' : ''} aria-pressed={list} onClick={() => setList(true)}>
        <List />
        Lista
      </button>
    </div>
  )
  const p = modal?.p
  return (
    <>
      <header>
        <div className="top">
          <button
            className="brand"
            aria-label="Medimapa, volver al inicio"
            onClick={() => {
              update(basic)
              setList(false)
              order(sorts[0])
              results.current.scrollTop = 0
            }}
          >
            <img src="/mark.svg" alt="" />
            <span>
              Medi<em>mapa</em>
            </span>
          </button>
          <div className="location">{zone}</div>
          <label className="search">
            <Search size={20} />
            <input
              aria-label="Buscar centros"
              placeholder="Busca un centro, especialidad o zona"
              value={f.q}
              onChange={(e) => change('q', e.target.value)}
            />
            {f.q && (
              <button aria-label="Borrar búsqueda" onClick={() => change('q', '')}>
                <X size={16} />
              </button>
            )}
          </label>
          <nav>
            <button
              aria-label="Guardados"
              className={f.saved ? 'on' : ''}
              aria-pressed={f.saved}
              onClick={() => {
                change('saved', !f.saved)
                if (mobile) setList(true)
              }}
            >
              <Heart size={20} fill={f.saved ? 'currentColor' : 'none'} />
              <span>Guardados</span>
              {saved.size > 0 && <b>{saved.size}</b>}
            </button>
            <button aria-label="Ayuda" onClick={() => show({ type: 'Cómo funciona' })}>
              <CircleHelp size={20} />
              <span>Ayuda</span>
            </button>
          </nav>
        </div>
        <div className="toolbar">
          <div className="filters">
            {filterDrop('spec', 'Especialidad', specialties, <Stethoscope size={18} />)}
            {filterDrop('insurance', 'Seguro', insurance, <ShieldCheck size={18} />)}
            <div className="line" />
            {chip('same', 'Misma visita', <GoldStar size={19} />)}
            {chip('walk', 'Sin cita', <Steps size={19} />)}
            {chip('lab', 'Laboratorios', <Flask size={18} />)}
            <button
              aria-label="Más filtros"
              className={'filter more-button ' + (f.book ? 'on' : '')}
              onClick={() => show({ type: 'Filtros', draft: f })}
            >
              <SlidersHorizontal size={17} />
              <span>Más filtros</span>
              {f.book && <b>1</b>}
            </button>
          </div>
          {tabs}
        </div>
      </header>
      <main className={list ? 'list' : ''}>
        <section ref={results} className="results" hidden={!list && mobile}>
          <div className="result-top">
            <h1>
              {f.saved ? 'Guardados' : f.district || 'Centros en Madrid'}{' '}
              <span aria-live="polite">{filtered.length}</span>
            </h1>
            <Drop
              {...drop}
              id="sort"
              align="right"
              className="sort"
              button={
                <>
                  <ArrowUpDown size={16} />
                  {sort}
                </>
              }
              options={sorts.map((t) => [t, t])}
              selected={sort}
              onChange={order}
            />
          </div>
          {active && (
            <button className="reset" onClick={() => update(basic)}>
              Limpiar filtros <X size={14} />
            </button>
          )}
          <div className="cards">
            {filtered.map((p) => (
              <Card key={p.id} {...{ open, book, p, toggle }} saved={saved.has(p.id)} hover={highlight} />
            ))}
          </div>
          {!filtered.length && (
            <div className="empty">
              <MapPinned size={38} />
              <h2>{f.saved && !saved.size ? 'Aún no has guardado centros' : 'No hay coincidencias'}</h2>
              <p>
                {f.saved && !saved.size
                  ? 'Pulsa el corazón en una ficha para guardarla aquí.'
                  : 'Cambia de zona o elimina algún filtro.'}
              </p>
              <button className="primary" onClick={() => update(basic)}>
                Ver todos los centros
              </button>
            </div>
          )}
        </section>
        <MapView
          places={filtered}
          open={open}
          hover={hover}
          single={mobile}
          visible={!list}
          showList={() => setList(true)}
          filtersKey={active ? key : ''}
        />
      </main>
      <button className="demo" onClick={() => show({ type: 'Cómo funciona' })}>
        <Info size={14} />
        Datos de ejemplo
      </button>
      {modal && (
        <Modal
          key={modal.type}
          title={modal.type}
          close={close}
          back={modal.type === 'Reservar cita' ? () => open(p) : null}
        >
          {modal.type === 'Centro' && <Details {...{ p, toggle, book }} saved={saved.has(p.id)} />}
          {modal.type === 'Reservar cita' && (
            <>
              <div className="booking">
                <CalendarDays size={30} />
                <h3>{p.name}</h3>
                <p>
                  En la versión final, este botón abrirá la página oficial del centro para elegir servicio,
                  día y hora.
                </p>
              </div>
              <p className="notice">
                <Info size={17} />
                Estás en una demostración. No se ha solicitado ninguna cita.
              </p>
              <button className="primary wide" onClick={close}>
                Entendido
              </button>
            </>
          )}
          {modal.type === 'Cómo funciona' && (
            <>
              <p className="notice">
                <Info size={17} />
                Prototipo con datos ficticios. Las fotos son ilustrativas y las reservas están desactivadas.
              </p>
              <p className="info">
                <MapPinned />
                <span>
                  Explora Madrid o pulsa en la ubicación para elegir un distrito. Abre una ficha desde su
                  nombre o su marcador.
                </span>
              </p>
              <p className="info">
                <GoldStar />
                <span>
                  <b>Misma visita</b>
                  <br />
                  El centro ofrece alguna prueba durante la consulta. En la ficha se detalla cuál.
                </span>
              </p>
              <p className="info">
                <Steps />
                <span>
                  <b>Sin cita</b>
                  <br />
                  Puedes hacerte determinadas pruebas sin reservar hora. Puede ser necesaria una prescripción.
                </span>
              </p>
              <p className="info">
                <FlaskConical color="#8454d9" />
                <span>
                  <b>Laboratorios</b>
                  <br />
                  Filtra los puntos de análisis y toma de muestras.
                </span>
              </p>
              <p className="info">
                <ShieldCheck />
                <span>
                  <b>Adeslas</b>
                  <br />
                  El filtro distingue centros con y sin Adeslas de aquellos con cobertura pendiente de
                  confirmar. Comprueba siempre la prueba y tu póliza.
                </span>
              </p>
              <p className="info">
                <Heart />
                <span>Los guardados se conservan en este navegador.</span>
              </p>
            </>
          )}
          {modal.type === 'Filtros' && (
            <form
              onSubmit={(e) => {
                e.preventDefault()
                update(modal.draft)
                close()
              }}
            >
              {[
                ['district', 'Distrito', options('Todo Madrid', districts)],
                ['spec', 'Especialidad', options('Todas', specialties)],
                ['insurance', 'Seguro', options('Todos', insurance)],
              ].map(([k, label, opts]) => (
                <label key={k}>
                  {label}
                  <select
                    value={modal.draft[k]}
                    onChange={(e) =>
                      show({
                        ...modal,
                        draft: {
                          ...modal.draft,
                          [k]: e.target.value,
                          ...(k === 'spec' && e.target.value ? { lab: false } : {}),
                        },
                      })
                    }
                  >
                    {opts.map(([l, v]) => (
                      <option key={l} value={v}>
                        {l}
                      </option>
                    ))}
                  </select>
                </label>
              ))}
              {[
                ['same', 'Pruebas en la misma visita'],
                ['walk', 'Pruebas sin cita'],
                ['lab', 'Laboratorios'],
                ['book', 'Reserva online'],
              ].map(([k, label]) => (
                <label key={k}>
                  <input
                    type="checkbox"
                    checked={modal.draft[k]}
                    onChange={(e) =>
                      show({
                        ...modal,
                        draft: {
                          ...modal.draft,
                          [k]: e.target.checked,
                          ...(k === 'lab' && e.target.checked ? { spec: '' } : {}),
                        },
                      })
                    }
                  />
                  {label}
                </label>
              ))}
              <div className="form-buttons">
                <button type="button" className="secondary" onClick={() => show({ ...modal, draft: basic })}>
                  Limpiar todo
                </button>
                <button className="primary">Aplicar filtros</button>
              </div>
            </form>
          )}
        </Modal>
      )}
    </>
  )
}
createRoot(document.getElementById('root')).render(<App />)
